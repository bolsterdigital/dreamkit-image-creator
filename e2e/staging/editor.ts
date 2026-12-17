// Rehearsal only: the built image creator on this machine, behind the origin the
// proof sites expect. Only the test browser resolves that name to here, and its
// Dreamkit ID is synthetic. The CMS pages are the real ones.
import { execFileSync, spawn } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { request, type RequestListener } from 'node:http';
import { createServer } from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { clientId, clientSecret, createIssuer } from '../../tests/support/issuer.ts';

const [front, app, idp] = [5490, 5491, 5492];
const root = join(import.meta.dirname, '../..');

/** The same value staging runs with, so a rehearsal also reads the reviewed file. */
function destinations() {
  const compose = readFileSync(join(root, 'deploy/staging/compose.yaml'), 'utf8');
  const value = /IMAGE_CREATOR_DESTINATIONS: >-\n([\s\S]*?)\n    networks:/.exec(compose)?.[1];
  return JSON.stringify(JSON.parse(value ?? ''));
}

export async function startEditor(origin: string) {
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
      IMAGE_CREATOR_DESTINATIONS: destinations(),
    },
  });
  for (let tries = 0; tries < 50; tries++) {
    if (await fetch(`http://localhost:${app}/health`).catch(() => undefined)) break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return {
    issuer,
    args: [
      `--host-resolver-rules=MAP ${host}:443 127.0.0.1:${front}`,
      `--ignore-certificate-errors-spki-list=${pin}`,
    ],
    stop() {
      child.kill();
      for (const server of servers) server.close().closeAllConnections();
      rmSync(directory, { recursive: true });
    },
  };
}
