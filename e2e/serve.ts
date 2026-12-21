// Starts the synthetic Dreamkit ID over HTTPS and a small CMS next to the app, so
// the app runs with its real settings contract. Usage: node e2e/serve.ts <command> [args]
// E2E_HTTPS=1 serves the app over HTTPS: WebKit refuses its cookies on http://localhost.
// The app gets a fresh database next to the one DATABASE_URL names, with the
// fixtures as published revisions; it is dropped again when the app stops.
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import {
  createServer as createHttpServer,
  request as httpRequest,
  type RequestListener,
} from 'node:http';
import { createServer } from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sql } from 'kysely';
import { createFreshDatabase, createRuntimeLogin, fillCatalogue } from '../tests/support/db.ts';
import {
  clientId,
  clientSecret,
  createIssuer,
  grant,
  managerGrant,
  projectsJson,
} from '../tests/support/issuer.ts';
import { createCms } from './cms/server.ts';

const port = process.env.PORT ?? '5173';
const analytics = process.env.E2E_ANALYTICS === '1';
const https = !!process.env.E2E_HTTPS || analytics;
// Chromium maps this name to the local TLS proxy in playwright.config.ts.
const origin = analytics
  ? 'https://beeldmaker.dreamkit.eu'
  : `${https ? 'https' : 'http'}://localhost:${port}`;
const issuerPort = Number(port) + 1;
const issuer = 'https://localhost:' + issuerPort;
const id = createIssuer(issuer, origin);
const cmsPort = Number(port) + 2;
const appPort = https ? Number(port) + 3 : port;
const cmsOrigin = 'http://localhost:' + cmsPort;
const cms = createCms(cmsOrigin, origin);
const database = await createFreshDatabase('image_creator_e2e');
const runtime = process.env.E2E_DB_RUNTIME
  ? await createRuntimeLogin(database.db, database.url)
  : undefined;
const seed = () => fillCatalogue(database.db);
await seed();

// Test scenarios, set through /test/<name>.
const scenarios: Record<string, () => unknown> = {
  reset: async () => {
    id.reset();
    cms.reset();
    await seed();
  },
  // Manager e keeps the editor role and loses the brand role.
  'revoke-brand': () => (id.state.grants.e = [grant('e', 'pilot-atelier')]),
  'restore-brand': () => (id.state.grants.e = [managerGrant('e', 'pilot-atelier')]),
  // A project without any published profile.
  'no-profiles': async () => {
    await sql`TRUNCATE brand_profile_revisions, brand_profile_drafts, brand_profiles`.execute(
      database.db,
    );
  },
  revoke: () => (id.state.grants.a = []),
  restore: () => (id.state.grants.a = [grant('a', 'pilot-atelier')]),
  outage: () => (id.state.lookup = () => new Response(null, { status: 502 })),
  recover: () => (id.state.lookup = undefined),
  expire: () => id.tokens.clear(),
  'cms-same-origin': () => (cms.state.openerPolicy = 'same-origin'),
  'cms-allow-popups': () => (cms.state.openerPolicy = 'same-origin-allow-popups'),
  // Site 2 claims the project of site 1.
  'cms-wrong-project': () => (cms.state.projects['site-2'] = 'pilot-atelier'),
};

const directory = mkdtempSync(join(tmpdir(), 'image-creator-issuer-'));
const [key, cert] = [join(directory, 'key.pem'), join(directory, 'cert.pem')];
execFileSync(
  'openssl',
  [
    ...['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost'],
    ...['-addext', 'subjectAltName=DNS:localhost', '-keyout', key, '-out', cert],
  ],
  { stdio: 'ignore' },
);

function serve(base: string, handle: (request: Request) => Promise<Response>): RequestListener {
  return async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    const answer = await handle(
      new Request(new URL(request.url!, base), {
        method: request.method,
        headers: request.headers as Record<string, string>,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      }),
    );
    response.writeHead(answer.status, Object.fromEntries(answer.headers));
    response.end(Buffer.from(await answer.arrayBuffer()));
  };
}

const tls = { key: readFileSync(key), cert: readFileSync(cert) };

// A real local HTTPS receiver: browser keepalive requests can bypass the
// Playwright request interceptor. Never send these probes to the live service.
const events: { url: string; method: string; body: string; headers: Record<string, unknown> }[] =
  [];
let analyticsBlocked = false;
if (process.env.E2E_COLLECTOR === '1')
  createServer(tls, async (request, response) => {
    if (request.headers.host === `localhost:${Number(port) + 4}`) {
      if (request.url === '/test/reset' || request.url === '/test/block') {
        events.length = 0;
        analyticsBlocked = request.url === '/test/block';
        response.end('ok');
        return;
      }
      if (request.url === '/test/events') {
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify(events));
        return;
      }
    }
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    events.push({
      url: `https://${request.headers.host}${request.url}`,
      method: request.method!,
      body: Buffer.concat(chunks).toString('utf8'),
      headers: request.headers,
    });
    if (analyticsBlocked) response.destroy();
    else response.writeHead(202, { 'Access-Control-Allow-Origin': '*' }).end('{}');
  }).listen(Number(port) + 4, 'localhost');

const server = createServer(
  tls,
  serve(issuer, async (request) => {
    const { pathname } = new URL(request.url);
    const scenario = scenarios[pathname.replace('/test/', '')];
    if (!pathname.startsWith('/test/') || !scenario) return id.handle(request);
    await scenario();
    return Response.json({ lookups: id.state.lookups });
  }),
);
createHttpServer(serve(cmsOrigin, cms.handle)).listen(cmsPort, 'localhost');
if (https)
  createServer(tls, (request, response) => {
    const { method, url: path, headers } = request;
    const forward = httpRequest({ port: appPort, method, path, headers }, (answer) => {
      response.writeHead(answer.statusCode!, answer.headers);
      answer.pipe(response);
    });
    forward.on('error', () => response.writeHead(502).end());
    request.pipe(forward);
  }).listen(Number(port), 'localhost');

server.listen(issuerPort, 'localhost', () => {
  const [command, ...args] = process.argv.slice(2);
  const app = spawn(command!, args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      PORT: String(appPort),
      ORIGIN: origin,
      IMAGE_CREATOR_OIDC_ISSUER: issuer,
      IMAGE_CREATOR_OIDC_CLIENT_ID: clientId,
      IMAGE_CREATOR_OIDC_CLIENT_SECRET: clientSecret,
      IMAGE_CREATOR_DESTINATIONS: JSON.stringify(cms.destinations),
      IMAGE_CREATOR_PROJECTS: projectsJson,
      DATABASE_URL: runtime?.url ?? database.url,
      IMAGE_CREATOR_DB_MODE: runtime ? 'runtime' : 'migrate',
      IMAGE_CREATOR_ANALYTICS: analytics ? '1' : '',
      BODY_SIZE_LIMIT: '3M',
      NODE_EXTRA_CA_CERTS: cert,
    },
  });
  console.log(`Open ${origin}/projects/pilot-atelier`);
  console.log(`Or start from the CMS at ${cmsOrigin}/sites/site-1/media/create`);
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => app.kill(signal));
  app.on('exit', async (code) => {
    rmSync(directory, { recursive: true });
    await database.drop().catch(() => {});
    await runtime?.drop().catch(() => {});
    process.exit(code ?? 0);
  });
});
