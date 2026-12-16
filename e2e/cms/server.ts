// A small CMS with two sites on one origin, as Mycel has them. It serves the
// example page and keeps uploads in memory. A real CMS also checks its session.
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

interface Item {
  id: number;
  exportKey: string;
  title: string;
  alt: string;
  name: string;
  type: string;
  png: Buffer;
}

const names = { 'site-1': 'Proefsite Atelier', 'site-2': 'Proefsite Collectie' };
type Site = keyof typeof names;
const script = readFileSync(new URL('media-page.js', import.meta.url));

export function createCms(origin: string, imageCreator: string) {
  const token = randomUUID();
  const state = {
    /** Cross-Origin-Opener-Policy of the page. Mycel sends one, WordPress does not. */
    openerPolicy: undefined as string | undefined,
    projects: {} as Record<Site, string>,
    items: {} as Record<Site, Item[]>,
  };

  function reset() {
    Object.assign(state, {
      openerPolicy: undefined,
      projects: { 'site-1': 'pilot-atelier', 'site-2': 'pilot-collectie' },
      items: { 'site-1': [], 'site-2': [] },
    });
  }
  reset();

  /** What Image Creator has to know about these sites. */
  const destinations = Object.fromEntries(
    (Object.keys(names) as Site[]).map((site) => [
      state.projects[site],
      [{ name: names[site], origin, site }],
    ]),
  );

  function page(site: Site) {
    const settings = Object.entries({
      'image-creator': imageCreator,
      project: state.projects[site],
      site,
      upload: `/sites/${site}/media`,
      token,
    });
    const attributes = settings.map(([name, value]) => `data-${name}="${value}"`).join(' ');
    return `<!doctype html>
<html lang="nl">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Media · ${names[site]}</title>
<body ${attributes}>
<h1>Media van ${names[site]}</h1>
<button>Maak een beeld</button>
<p role="status"></p>
<ul></ul>
<script type="module" src="/media-page.js"></script>
`;
  }

  async function upload(request: Request, site: Site) {
    if (request.headers.get('x-csrf-token') !== token) return new Response(null, { status: 403 });
    const form = await request.formData();
    const file = form.get('file') as File;
    const png = Buffer.from(await file.arrayBuffer());
    if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a')
      return new Response('Dit is geen PNG.', { status: 422 });
    const id = state.items[site].length + 1;
    const [exportKey, title, alt] = ['exportKey', 'title', 'alt'].map((name) =>
      String(form.get(name)),
    ) as [string, string, string];
    state.items[site].push({ id, exportKey, title, alt, name: file.name, type: file.type, png });
    return Response.json({ url: `/sites/${site}/media/${id}` }, { status: 201 });
  }

  async function handle(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/media-page.js')
      return new Response(script, { headers: { 'Content-Type': 'text/javascript' } });
    const [, site, rest] = /^\/sites\/(site-[12])\/media(.*)$/.exec(pathname) ?? [];
    if (!site) return new Response(null, { status: 404 });
    const items = state.items[site as Site];
    if (rest === '/create') {
      const headers = new Headers({ 'Content-Type': 'text/html' });
      if (state.openerPolicy) headers.set('Cross-Origin-Opener-Policy', state.openerPolicy);
      return new Response(page(site as Site), { headers });
    }
    if (rest === '')
      return request.method === 'POST'
        ? upload(request, site as Site)
        : Response.json(items.map((item) => ({ ...item, png: item.png.toString('base64') })));
    const item = items.find(({ id }) => rest === '/' + id);
    if (!item) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(item.png), { headers: { 'Content-Type': item.type } });
  }

  return { state, reset, destinations, handle };
}
