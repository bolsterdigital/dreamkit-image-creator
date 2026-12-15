// Starts the synthetic Dreamkit ID over HTTPS next to the app, so the app runs
// with its real settings contract. Usage: node e2e/serve.ts <command> [args]
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { clientId, clientSecret, createIssuer, grant } from '../tests/support/issuer.ts';

const port = process.env.PORT ?? '5173';
const origin = 'http://localhost:' + port;
const issuerPort = Number(port) + 1;
const issuer = 'https://localhost:' + issuerPort;
const id = createIssuer(issuer, origin);

// Test scenarios, set through /test/<name>.
const scenarios: Record<string, () => void> = {
  reset: id.reset,
  revoke: () => (id.state.grants.a = []),
  restore: () => (id.state.grants.a = [grant('a', 'pilot-atelier')]),
  outage: () => (id.state.lookup = () => new Response(null, { status: 502 })),
  recover: () => (id.state.lookup = undefined),
  expire: () => id.tokens.clear(),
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

const server = createServer(
  { key: readFileSync(key), cert: readFileSync(cert) },
  async (request, response) => {
    const url = new URL(request.url!, issuer);
    const scenario = scenarios[url.pathname.replace('/test/', '')];
    if (url.pathname.startsWith('/test/') && scenario) {
      scenario();
      response.end(JSON.stringify({ lookups: id.state.lookups }));
      return;
    }
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    const answer = await id.handle(
      new Request(url, {
        method: request.method,
        headers: request.headers as Record<string, string>,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      }),
    );
    response.writeHead(answer.status, Object.fromEntries(answer.headers));
    response.end(Buffer.from(await answer.arrayBuffer()));
  },
);

server.listen(issuerPort, 'localhost', () => {
  const [command, ...args] = process.argv.slice(2);
  const app = spawn(command!, args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      PORT: port,
      ORIGIN: origin,
      IMAGE_CREATOR_OIDC_ISSUER: issuer,
      IMAGE_CREATOR_OIDC_CLIENT_ID: clientId,
      IMAGE_CREATOR_OIDC_CLIENT_SECRET: clientSecret,
      NODE_EXTRA_CA_CERTS: cert,
    },
  });
  console.log(`Open ${origin}/projects/pilot-atelier`);
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => app.kill(signal));
  app.on('exit', (code) => {
    rmSync(directory, { recursive: true });
    process.exit(code ?? 0);
  });
});
