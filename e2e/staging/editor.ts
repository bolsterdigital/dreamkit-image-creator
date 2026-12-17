// Rehearsal only: the built image creator on this machine, behind the origin the
// proof sites expect. Only the test browser resolves that name to here, and its
// Dreamkit ID is synthetic. The CMS pages are the real ones. The app gets the
// registry and destinations of staging and a fresh database with the catalogue
// of staging, next to the one DATABASE_URL names (start Postgres as the README says).
import { execFileSync, spawn } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { request, type RequestListener } from 'node:http';
import { createServer } from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { composeSetting } from '../../tests/support/compose.ts';
import { createFreshDatabase, fillCatalogue } from '../../tests/support/db.ts';
import { clientId, clientSecret, createIssuer } from '../../tests/support/issuer.ts';

const [front, app, idp] = [5490, 5491, 5492];
const root = join(import.meta.dirname, '../..');

export async function startEditor(origin: string) {
  // Read before anything starts: a Compose the reader no longer understands stops here.
  const settings = {
    IMAGE_CREATOR_PROJECTS: composeSetting('IMAGE_CREATOR_PROJECTS'),
    IMAGE_CREATOR_DESTINATIONS: composeSetting('IMAGE_CREATOR_DESTINATIONS'),
  };
  const database = await createFreshDatabase('image_creator_rehearsal');
  await fillCatalogue(database.db);
  const directory = mkdtempSync(join(tmpdir(), 'image-creator-staging-'));
  const [key, cert] = [join(directory, 'key.pem'), join(directory, 'cert.pem')];
  const host = new URL(origin).hostname;
  execFileSync(
    'openssl',
    [
      ...['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost'],
      ...['-addext', `subjectAltName=DNS:localhost,DNS:${host}`, '-keyout', key, '-out', cert],
    ],
    { stdio: 'ignore' },
  );
  const tls = { key: readFileSync(key), cert: readFileSync(cert) };
  // The browser accepts this one certificate and no other: a certificate error
  // on the real WordPress sites still stops the rehearsal.
  const spki = new X509Certificate(tls.cert).publicKey.export({ type: 'spki', format: 'der' });
  const pin = createHash('sha256').update(spki).digest('base64');
  const issuer = 'https://localhost:' + idp;
  const id = createIssuer(issuer, origin);
  const identity: RequestListener = async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk);
    const answer = await id.handle(
      new Request(new URL(req.url!, issuer), {
        method: req.method,
        headers: req.headers as Record<string, string>,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      }),
    );
    res.writeHead(answer.status, Object.fromEntries(answer.headers));
    res.end(Buffer.from(await answer.arrayBuffer()));
  };
  const proxy: RequestListener = (req, res) => {
    const { method, url, headers } = req;
    const forward = request({ port: app, method, path: url, headers }, (answer) => {
      res.writeHead(answer.statusCode!, answer.headers);
      answer.pipe(res);
    });
    forward.on('error', () => res.writeHead(502).end());
    req.pipe(forward);
  };
  const servers = [
    createServer(tls, identity).listen(idp, 'localhost'),
    createServer(tls, proxy).listen(front, '127.0.0.1'),
  ];
  const child = spawn('node', ['build/index.js'], {
    cwd: root,
    stdio: ['ignore', 'ignore', 'inherit'],
    env: {
      PATH: process.env.PATH,
      PORT: String(app),
      ORIGIN: origin,
      NODE_EXTRA_CA_CERTS: cert,
      IMAGE_CREATOR_OIDC_ISSUER: issuer,
      IMAGE_CREATOR_OIDC_CLIENT_ID: clientId,
      IMAGE_CREATOR_OIDC_CLIENT_SECRET: clientSecret,
      ...settings,
      DATABASE_URL: database.url,
      // As the Dockerfile sets it.
      BODY_SIZE_LIMIT: '3M',
    },
  });
  let exited: number | null | undefined;
  const gone = new Promise((resolve) => child.on('exit', resolve)).then(
    (code) => (exited = code as number | null),
  );
  const stop = async () => {
    for (const server of servers) server.close().closeAllConnections();
    // The app before its database, so it does not report the connections it loses.
    child.kill();
    await gone;
    rmSync(directory, { recursive: true, force: true });
    await database.drop().catch(() => {});
  };
  for (let tries = 0; ; tries++) {
    const answer = await fetch(`http://localhost:${app}/health`).catch(() => undefined);
    if (answer?.ok) break;
    if (exited !== undefined || tries === 50) {
      await stop();
      throw new Error(
        `de lokale beeldmaker start niet (${exited === undefined ? 'geen /health na tien seconden' : 'exit ' + exited})`,
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return {
    issuer,
    args: [
      `--host-resolver-rules=MAP ${host}:443 127.0.0.1:${front}`,
      `--ignore-certificate-errors-spki-list=${pin}`,
    ],
    stop,
  };
}
