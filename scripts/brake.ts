// Guesses at the proxy access of a protected app until the brake answers. Only
// random passwords; the real one is not read. This address stays refused until
// it has been silent for a minute, so run the probe first.
// Usage: node scripts/brake.ts staging|production
import { randomBytes } from 'node:crypto';
import { resolve4, resolve6 } from 'node:dns/promises';
import { readFileSync } from 'node:fs';
import { Agent, get } from 'node:https';
import { pathToFileURL } from 'node:url';

export const hosts = {
  staging: 'beeldmaker-staging.dreamkit.eu',
  production: 'beeldmaker.dreamkit.eu',
};
export type Target = keyof typeof hosts;

/** How many requests one address gets before the brake, from the definition itself. */
export function burst(target: Target) {
  const file = new URL(`../deploy/${target}/compose.yaml`, import.meta.url);
  const value = /ratelimit\.burst=(\d+)'/.exec(readFileSync(file, 'utf8'))?.[1];
  if (!value) throw new Error('Geen rem in Compose');
  return Number(value);
}

type Guess = () => Promise<{ status?: number; challenge?: string }>;

export function guesser(ip: string, target: Target) {
  const agent = new Agent({ keepAlive: true, maxSockets: 10 });
  const host = hosts[target];
  const guess: Guess = () =>
    new Promise((resolve, reject) => {
      const request = get(
        {
          hostname: ip,
          servername: host,
          headers: { Host: host },
          path: '/health',
          auth: 'beheer:' + randomBytes(16).toString('hex'),
          agent,
          rejectUnauthorized: true,
          signal: AbortSignal.timeout(10000),
        },
        (response) => {
          response.resume();
          response.on('end', () =>
            resolve({
              status: response.statusCode,
              challenge: response.headers['www-authenticate'],
            }),
          );
        },
      );
      request.on('error', reject);
    });
  return { guess, close: () => agent.destroy() };
}

async function refusals(guess: Guess, count: number) {
  const answers = await Promise.all(Array.from({ length: count }, guess));
  for (const { status, challenge } of answers)
    if (status !== 429 && !(status === 401 && challenge?.startsWith('Basic ')))
      throw new Error(`Onverwacht antwoord op foute toegang (HTTP ${status})`);
  return answers.filter(({ status }) => status === 401).length;
}

/** Resolves to the number of guesses that reached the password check. */
export async function brake(
  guess: Guess,
  limit: number,
  pause = () => new Promise((resolve) => setTimeout(resolve, 5000)),
) {
  let checked = 0;
  // A refill during the run may let one or two more through.
  for (let sent = 0; sent < limit + 50; sent += 25) checked += await refusals(guess, 25);
  if (checked > limit + 2) throw new Error(`Geen rem: ${checked} pogingen gecontroleerd`);
  await pause();
  if ((await refusals(guess, 25)) > 1) throw new Error('Een korte pauze heft de rem op');
  return checked;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const target = process.argv[2] as Target;
    if (!Object.hasOwn(hosts, target ?? '')) throw new Error('Kies staging of production');
    const none = (error: NodeJS.ErrnoException) => {
      if (error.code === 'ENODATA') return [];
      throw error;
    };
    const ips = (
      await Promise.all([resolve4(hosts[target]), resolve6(hosts[target]).catch(none)])
    ).flat();
    for (const ip of ips) {
      const { guess, close } = guesser(ip, target);
      const checked = await brake(guess, burst(target)).finally(close);
      console.log(ip, `afgeremd na ${checked} foute pogingen, ook na een pauze`);
    }
    console.log('Dit adres krijgt weer toegang na een minuut zonder aanvragen.');
  } catch (error) {
    console.error('STOP', (error as NodeJS.ErrnoException).code ?? (error as Error).message);
    process.exitCode = 1;
  }
}
