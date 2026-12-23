import type { BrowserContext } from '@playwright/test';

const files = new Map<string, { headers: Record<string, string>; body: Buffer }>();

/**
 * With proxy access set, the browser keeps no cache: every page asks for every
 * script and font again, and the brake of the proxy (deploy/) ends the run. The
 * names of these files carry a hash, so one copy serves every browser of a run.
 *
 * The browser itself fetches the first copy. route.fetch() would leave from Node,
 * past the host mapping that keeps a rehearsal away from the real app.
 */
export async function keepAssets(context: BrowserContext, origin: string) {
  const prefix = origin + '/_app/immutable/';
  context.on('response', async (response) => {
    const url = response.url();
    if (!url.startsWith(prefix) || !response.ok() || files.has(url)) return;
    const body = await response.body().catch(() => undefined); // the page closed
    if (!body) return;
    // The body comes decoded, so these two no longer describe it.
    const { 'content-encoding': _, 'content-length': __, ...headers } = response.headers();
    files.set(url, { headers, body });
  });
  await context.route(prefix + '**', (route) => {
    const known = files.get(route.request().url());
    return (known ? route.fulfill(known) : route.continue()).catch(() => {});
  });
}
