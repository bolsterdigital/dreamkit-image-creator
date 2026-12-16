// Example of the CMS side of docs/reference/cms-export.md, for Mycel and WordPress.
// @ts-check

/** Settings of this site, written by the server. Never take them from the address or a message. */
const settings =
  /** @type {Record<'imageCreator' | 'project' | 'site' | 'upload' | 'token', string>} */ (
    /** @type {unknown} */ (document.body.dataset)
  );
const schema = 'dreamkit.image-export/draft-1';
const button = /** @type {HTMLButtonElement} */ (document.querySelector('button'));
const status = /** @type {HTMLElement} */ (document.querySelector('[role=status]'));
const list = /** @type {HTMLElement} */ (document.querySelector('ul'));

/** @type {Window | null} */
let editor = null;
/** Export keys this page has stored already, so a repeat does not make a second item. */
const stored = new Set();

button.addEventListener('click', () => {
  if (editor && !editor.closed) return editor.focus();
  // Without noopener: the two windows need each other.
  editor = window.open(`${settings.imageCreator}/projects/${settings.project}`);
  status.textContent = editor ? '' : 'Je browser hield het venster tegen. Sta pop-ups toe.';
});

window.addEventListener('message', async ({ source, origin, data }) => {
  if (!editor || source !== editor || origin !== settings.imageCreator) return;
  if (data?.schema !== schema || data.project !== settings.project) return;
  const { project, site } = settings;
  const from = editor;
  /** @param {object} message */
  const answer = (message) => from.postMessage({ schema, project, ...message }, origin);

  // A WordPress site has an origin of its own and leaves out `site`.
  if (data.kind === 'ready') answer({ kind: 'connected', ...(site && { site }) });
  if (data.kind === 'export' && isExport(data))
    answer({ exportKey: data.exportKey, ...(await store(data)) });
});

/**
 * @typedef {{ exportKey: string, file: File, title: string, alt: string }} Export
 * @param {any} data
 * @returns {data is Export}
 */
function isExport({ exportKey, file, title, alt }) {
  return file instanceof File && [exportKey, title, alt].every((text) => typeof text === 'string');
}

/** @param {Export} image */
async function store({ exportKey, file, title, alt }) {
  if (stored.has(exportKey)) return { kind: 'stored' };
  const body = new FormData();
  for (const [name, value] of Object.entries({ exportKey, title, alt })) body.append(name, value);
  body.append('file', file);
  try {
    // The ordinary upload route, with the session and the rights of this editor.
    const response = await fetch(settings.upload, {
      method: 'POST',
      headers: { 'X-CSRF-Token': settings.token },
      body,
      signal: AbortSignal.timeout(120_000),
    });
    if (response.ok) {
      const { url } = await response.json();
      stored.add(exportKey);
      show(url, title, alt);
      return { kind: 'stored' };
    }
    /** @type {Record<number, string>} */
    const reasons = { 401: 'signed-out', 403: 'forbidden', 413: 'too-large', 422: 'rejected' };
    const reason = reasons[response.status];
    if (reason) {
      const message = (await response.text()).slice(0, 300);
      return { kind: 'refused', reason, ...(message && { message }) };
    }
  } catch {
    // No answer: the image may or may not be there.
  }
  return { kind: 'refused', reason: 'unknown' };
}

/** The way back: the editor finds the item here once the other window closes.
 * @param {string} url
 * @param {string} title
 * @param {string} alt
 */
function show(url, title, alt) {
  const link = document.createElement('a');
  link.href = url;
  link.textContent = `Bekijk “${title}” in Media`;
  const item = document.createElement('li');
  item.append(link, ` Alt-tekst: ${alt}`);
  list.prepend(item);
  status.textContent = 'Het beeld staat in Media.';
}
