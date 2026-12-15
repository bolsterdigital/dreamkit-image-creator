import { resolve4, resolve6 } from 'node:dns/promises';
import { get } from 'node:https';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const host = 'beeldmaker-staging.dreamkit.eu';
const routes = ['/', '/auth/callback', '/projects/pilot-atelier', '/projects/pilot-collectie'];

async function addresses(resolve: typeof resolve4) {
  try {
    return await resolve(host);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENODATA') return [];
    throw error;
  }
}

function request(address: string, path: string, auth?: string) {
  return new Promise<{
    status: number | undefined;
    challenge?: string;
    marker?: string | string[];
  }>((resolve, reject) => {
    const req = get(
      {
        hostname: address,
        servername: host,
        headers: { Host: host },
        path,
        auth,
        agent: false,
        rejectUnauthorized: true,
        signal: AbortSignal.timeout(10000),
      },
      (res) => {
        resolve({
          status: res.statusCode,
          challenge: res.headers['www-authenticate'],
          marker: res.headers['x-dki-listener'],
        });
        res.destroy();
      },
    );
    req.on('error', reject);
  });
}

export async function probe(ips: string[], readAccess: () => string, fetchRoute = request) {
  if (!ips.length) throw new Error('DNS');
  for (const ip of ips) {
    for (const route of routes) {
      const result = await fetchRoute(ip, route);
      if (result.status !== 401 || !/^Basic\s+realm=/i.test(result.challenge ?? '')) {
        throw new Error(`Geen Basic-weigering op ${ip} ${route} (HTTP ${result.status})`);
      }
      console.log(ip, route, 'TLS OK, 401 Basic');
    }
  }
  const access = readAccess();
  if (!/^[^:\r\n]+:[^\r\n]+$/.test(access)) throw new Error('Proxytoegang ontbreekt');
  for (const ip of ips) {
    for (const route of routes.slice(0, 2)) {
      const result = await fetchRoute(ip, route, access);
      if (result.status !== (route === '/' ? 200 : 400) || result.marker !== 'preflight-v1') {
        throw new Error(`Listener niet bevestigd op ${ip} ${route} (HTTP ${result.status})`);
      }
      console.log(ip, route, 'listener OK', result.status);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const ips = (await Promise.all([addresses(resolve4), addresses(resolve6)])).flat();
    console.log('DNS', host, ips);
    await probe(ips, () => {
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
