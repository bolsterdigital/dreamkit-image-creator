// Probe every public DNS address, without following redirects or logging their values.
// node scripts/production.ts <approved sha> protected|released
import { resolve4, resolve6 } from 'node:dns/promises';
import { request as httpRequest, STATUS_CODES } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const host = 'beeldmaker.dreamkit.eu';
const origin = `https://${host}`;
const clientId = '404940932958388227';
const project = '/projects/dreamkit';

type Phase = 'protected' | 'released';
export interface Route {
  path: string;
  method?: 'POST';
  accept?: string;
  protocol?: 'http';
  host?: string;
}
export interface Answer {
  status?: number;
  headers: Record<string, string | undefined>;
  body: string;
}

function signIn({ status, headers, body }: Answer) {
  const location = headers.location ?? '';
  if (status !== 303 || body !== '' || !URL.canParse(location)) return false;
  const { origin, pathname, username, password, hash, searchParams } = new URL(location);
  return (
    origin + pathname === 'https://auth.dreamkit.eu/oauth/v2/authorize' &&
    !username &&
    !password &&
    !hash &&
    searchParams.getAll('client_id').join() === clientId &&
    searchParams.getAll('redirect_uri').join() === `https://${host}/auth/callback` &&
    searchParams.getAll('response_type').join() === 'code' &&
    searchParams.getAll('code_challenge_method').join() === 'S256' &&
    !!searchParams.get('code_challenge') &&
    !!searchParams.get('state') &&
    !!searchParams.get('nonce') &&
    searchParams.getAll('scope').join() ===
      'openid profile urn:zitadel:iam:org:project:id:zitadel:aud'
  );
}

const status = (expected: number) => (answer: Answer) => answer.status === expected;
// A 200 on SvelteKit's data transport must contain only the signed-out root
// and access errors. Checking the complete envelope catches accidental data.
const signedOut = { type: 'error', error: { status: 401, message: 'Signed out' } };
function deniedData(brand: boolean) {
  return (answer: Answer) => {
    if (answer.status !== 200) return false;
    try {
      return isDeepStrictEqual(JSON.parse(answer.body), {
        type: 'data',
        nodes: [
          { type: 'data', data: [{ signedIn: 1 }, false], uses: {} },
          signedOut,
          ...(brand ? [null] : []),
          signedOut,
        ],
      });
    } catch {
      return false;
    }
  };
}
const routes: [Route, (answer: Answer, sha: string) => boolean][] = [
  [
    { path: '/health', accept: 'application/json' },
    ({ status, body }, sha) =>
      status === 200 && body === JSON.stringify({ ok: true, version: sha }),
  ],
  [{ path: '/' }, status(200)],
  [
    { path: '/auth/callback' },
    (answer) => answer.status === 400 && answer.headers['referrer-policy'] === 'no-referrer',
  ],
  [{ path: project }, signIn],
  [{ path: project + '/huisstijl' }, signIn],
  [{ path: project, accept: 'application/json' }, status(401)],
  [{ path: project + '/__data.json', accept: 'application/json' }, deniedData(false)],
  [{ path: project + '/huisstijl/__data.json', accept: 'application/json' }, deniedData(true)],
  [{ path: project + '/huisstijl/nieuw', method: 'POST' }, status(401)],
  [{ path: project + '/logos/probe', accept: '*/*' }, status(401)],
  [{ path: project + '/fonts/probe', accept: '*/*' }, status(401)],
];

async function addresses(resolve: typeof resolve4) {
  try {
    return await resolve(host);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENODATA') return [];
    throw error;
  }
}

function request(address: string, route: Route, auth?: string) {
  return new Promise<Answer>((resolve, reject) => {
    const send = route.protocol === 'http' ? httpRequest : httpsRequest;
    const req = send(
      {
        hostname: address,
        servername: host,
        headers: {
          Host: route.host ?? host,
          Accept: route.accept ?? 'text/html',
          ...(route.method === 'POST'
            ? { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded' }
            : {}),
        },
        path: route.path,
        method: route.method ?? 'GET',
        auth,
        agent: false,
        rejectUnauthorized: true,
        signal: AbortSignal.timeout(10000),
      },
      async (res) => {
        try {
          let body = '';
          for await (const chunk of res.setEncoding('utf8')) {
            body += chunk;
            if (body.length > 1024 * 1024) throw new Error('Antwoord te groot');
          }
          const headers = Object.fromEntries(
            Object.entries(res.headers).map(([key, value]) => [
              key,
              Array.isArray(value) ? value.join(', ') : value,
            ]),
          );
          resolve({ status: res.statusCode, headers, body });
        } catch (error) {
          reject(error);
        }
      },
    );
    req.on('error', reject);
    // Empty form: even if access is accidentally open, this cannot create a profile.
    req.end();
  });
}

function appHeaders(answer: Answer) {
  const headers = answer.headers;
  return (
    headers['cache-control'] === 'private, no-store' &&
    headers['x-robots-tag'] === 'noindex, nofollow' &&
    headers['cross-origin-opener-policy'] === undefined &&
    headers['www-authenticate'] === undefined
  );
}

function refusedRouting(answer: Answer, route: Route) {
  const code = answer.status ?? 0;
  if (
    answer.headers['cache-control'] === 'private, no-store' ||
    answer.headers['x-robots-tag'] === 'noindex, nofollow' ||
    answer.headers['www-authenticate']
  )
    return false;
  if (code === 503 && answer.body === 'no available server\n') return true;
  if ([400, 403, 404, 421, 503].includes(code)) {
    const body = answer.body.trim();
    return (
      body === '' ||
      /^(?:\d{3} )?(?:bad request|forbidden|(?:page )?not found|misdirected request|service unavailable)$/i.test(
        body,
      )
    );
  }
  if (route.protocol !== 'http' || ![301, 302, 307, 308].includes(code)) return false;
  // A shared HTTP->HTTPS redirect is fine, but must not redirect to the app from a foreign host.
  const body = answer.body.trim();
  return (
    answer.headers.location === `https://${route.host ?? host}${route.path}` &&
    (body === '' || body === STATUS_CODES[code])
  );
}

export async function probe(
  ips: string[],
  sha: string,
  phase: Phase,
  readAccess: () => string,
  fetchRoute = request,
) {
  if (!ips.length) throw new Error('DNS');
  // Never send the Basic credential until every intended route on every IP is protected.
  if (phase === 'protected') {
    for (const ip of ips)
      for (const [route] of routes) {
        const answer = await fetchRoute(ip, route);
        if (
          answer.status !== 401 ||
          answer.headers['www-authenticate'] !== 'Basic realm="Dreamkit productievoorproef"'
        )
          throw new Error(`Geen Basic-weigering op ${ip} ${route.path} (HTTP ${answer.status})`);
      }
  }
  for (const ip of ips)
    for (const path of ['/health', '/auth/callback', project, project + '/huisstijl']) {
      for (const route of [
        { path, protocol: 'http' as const },
        { path, host: 'probe.invalid' },
        { path, host: ip.includes(':') ? `[${ip}]` : ip },
        { path, protocol: 'http' as const, host: 'probe.invalid' },
        { path, protocol: 'http' as const, host: ip.includes(':') ? `[${ip}]` : ip },
      ]) {
        const answer = await fetchRoute(ip, route);
        if (!refusedRouting(answer, route))
          throw new Error(`Onverwachte routing op ${ip} ${route.path} (HTTP ${answer.status})`);
      }
    }
  const access = phase === 'protected' ? readAccess() : undefined;
  if (phase === 'protected' && !/^[^:\r\n]+:[^\r\n]+$/.test(access ?? ''))
    throw new Error('Proxytoegang ontbreekt');
  for (const ip of ips)
    for (const [route, accept] of routes) {
      const answer = await fetchRoute(ip, route, access);
      if (!appHeaders(answer) || !accept(answer, sha))
        throw new Error(
          `App niet bevestigd op ${ip} ${route.method ?? 'GET'} ${route.path} (HTTP ${answer.status})`,
        );
      console.log(ip, route.method ?? 'GET', route.path, 'TLS OK', answer.status);
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [sha, phase] = process.argv.slice(2);
    if (!sha || !/^[0-9a-f]{40}$/.test(sha))
      throw new Error('Geef de volledige goedgekeurde SHA mee');
    if (phase !== 'protected' && phase !== 'released')
      throw new Error('Kies protected of released');
    const ips = (await Promise.all([addresses(resolve4), addresses(resolve6)])).flat();
    console.log('DNS', host, ips);
    await probe(ips, sha, phase, () => {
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
