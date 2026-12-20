// Checks the closed staging app from a participant's machine, per DNS address.
// Usage: node scripts/staging.ts <approved sha>
import { resolve4, resolve6 } from 'node:dns/promises';
import { get } from 'node:https';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const host = 'beeldmaker-staging.dreamkit.eu';
const clientId = '404122828779028483';

export interface Answer {
  status?: number;
  challenge?: string;
  location?: string;
  body?: string;
}

function startsSignIn({ status, location = '' }: Answer) {
  if (status !== 303 || !URL.canParse(location)) return false;
  const { origin, pathname, searchParams } = new URL(location);
  return (
    origin + pathname === 'https://auth.dreamkit.eu/oauth/v2/authorize' &&
    searchParams.get('client_id') === clientId &&
    searchParams.get('redirect_uri') === `https://${host}/auth/callback`
  );
}

/** What the app itself answers behind the proxy, for someone without a session. */
const routes: Record<string, (answer: Answer, sha: string) => boolean> = {
  '/health': ({ status, body }, sha) =>
    status === 200 && body === JSON.stringify({ ok: true, version: sha }),
  '/': ({ status }) => status === 200,
  '/auth/callback': ({ status }) => status === 400,
  '/projects/pilot-atelier': startsSignIn,
  '/projects/pilot-collectie': startsSignIn,
  '/projects/dreamkit': startsSignIn,
  '/projects/dreamkit/huisstijl': startsSignIn,
};

async function addresses(resolve: typeof resolve4) {
  try {
    return await resolve(host);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENODATA') return [];
    throw error;
  }
}

function request(address: string, path: string, auth?: string) {
  return new Promise<Answer>((resolve, reject) => {
    const req = get(
      {
        hostname: address,
        servername: host,
        headers: { Host: host, Accept: 'text/html' },
        path,
        auth,
        agent: false,
        rejectUnauthorized: true,
        signal: AbortSignal.timeout(10000),
      },
      async (res) => {
        try {
          let body = '';
          for await (const chunk of res.setEncoding('utf8')) body += chunk;
          resolve({
            status: res.statusCode,
            challenge: res.headers['www-authenticate'],
            location: res.headers.location,
            body,
          });
        } catch (error) {
          reject(error);
        }
      },
    );
    req.on('error', reject);
  });
}

export async function probe(
  ips: string[],
  sha: string,
  readAccess: () => string,
  fetchRoute = request,
) {
  if (!ips.length) throw new Error('DNS');
  for (const ip of ips) {
    for (const route of Object.keys(routes)) {
      const { status, challenge = '' } = await fetchRoute(ip, route);
      if (status !== 401 || !/^Basic\s+realm=/i.test(challenge))
        throw new Error(`Geen Basic-weigering op ${ip} ${route} (HTTP ${status})`);
      console.log(ip, route, 'TLS OK, 401 Basic');
    }
  }
  const access = readAccess();
  if (!/^[^:\r\n]+:[^\r\n]+$/.test(access)) throw new Error('Proxytoegang ontbreekt');
  for (const ip of ips) {
    for (const [route, accept] of Object.entries(routes)) {
      const answer = await fetchRoute(ip, route, access);
      if (!accept(answer, sha))
        throw new Error(`App niet bevestigd op ${ip} ${route} (HTTP ${answer.status})`);
      console.log(ip, route, 'app OK', answer.status);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const sha = process.argv[2] ?? '';
    if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('Geef de volledige goedgekeurde SHA mee');
    const ips = (await Promise.all([addresses(resolve4), addresses(resolve6)])).flat();
    console.log('DNS', host, ips);
    await probe(ips, sha, () => {
      if (!process.stdin.isTTY) return readFileSync(0, 'utf8').replace(/\r?\n$/, '');
      const input = spawnSync(
        '/bin/bash',
        ['-c', 'IFS= read -rs -p "Proxy (naam:wachtwoord): " access && printf "%s" "$access"'],
        { stdio: ['inherit', 'pipe', 'inherit'], encoding: 'utf8' },
      );
      console.error();
      return input.status === 0 ? input.stdout : '';
    });
  } catch (error) {
    console.error('STOP', (error as NodeJS.ErrnoException).code ?? (error as Error).message);
    process.exitCode = 1;
  }
}
