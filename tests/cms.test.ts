import assert from 'node:assert/strict';
import { beforeEach, test, type TestContext } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import {
  altText,
  createExportKeys,
  createLink,
  fileName,
  type Destination,
  type Outcome,
} from '../src/lib/cms.ts';

const schema = 'dreamkit.image-export/draft-1';
const project = 'pilot-atelier';
const shared = 'https://beheer.example';
const wordpress: Destination = { name: 'WordPress', origin: 'https://atelier.example' };
const mycel: Destination = { name: 'Mycel', origin: shared, site: 'atelier' };
const second: Destination = { name: 'Tweede Mycel', origin: shared, site: 'atelier-2' };
const keyFor = createExportKeys('ontwerp');
const image = {
  exportKey: keyFor('first version'),
  file: new File(['png'], 'titel.png', { type: 'image/png' }),
  title: 'Titel',
  alt: 'Alt',
};

beforeEach((t) => (t as TestContext).mock.timers.enable({ apis: ['setTimeout'] }));

/** Two windows: the editor, and a CMS page that answers when the test says so. */
function windows(destinations = [wordpress, mycel, second]) {
  const own = new EventTarget();
  const sent: { message: { kind: string }; origin: string }[] = [];
  const opener = {
    postMessage: (message: { kind: string }, origin: string) => void sent.push({ message, origin }),
  };
  const link = createLink(own as Window, opener as unknown as Window, project, destinations);
  function receive(data: unknown, origin = shared, source: unknown = opener) {
    own.dispatchEvent(Object.assign(new Event('message'), { data, origin, source }));
  }
  const kinds = () => sent.map(({ message }) => message.kind);
  return { link, sent, kinds, receive };
}

const connected = { schema, project, kind: 'connected' };
const stored = { schema, project, kind: 'stored', exportKey: image.exportKey };
const refused = { ...stored, kind: 'refused', reason: 'rejected' };

test('ready goes once to every registered origin, and never to *', () => {
  const { link, sent } = windows();
  link.connect(() => {});
  assert.deepEqual(sent, [
    { message: { schema, project, kind: 'ready' }, origin: wordpress.origin },
    { message: { schema, project, kind: 'ready' }, origin: shared },
  ]);
});

test('only the registered page of this project connects, each under its own name', () => {
  const answer = (data: unknown, origin?: string, source?: unknown) => {
    const found: string[] = [];
    const { link, receive } = windows();
    link.connect(({ name }) => found.push(name));
    receive(data, origin, source);
    receive(data, origin, source);
    return found;
  };
  assert.deepEqual(answer({ ...connected, site: 'atelier' }), ['Mycel']);
  assert.deepEqual(answer({ ...connected, site: 'atelier-2' }), ['Tweede Mycel']);
  assert.deepEqual(answer(connected, wordpress.origin), ['WordPress']);

  for (const [name, ...message] of [
    ['other origin', connected, 'https://elders.example'],
    ['opaque origin', connected, 'null'],
    ['other window', connected, wordpress.origin, {}],
    ['no window', connected, wordpress.origin, null],
    ['other project', { ...connected, project: 'pilot-collectie' }, wordpress.origin],
    ['site missing', connected, shared],
    ['site of another project', { ...connected, site: 'collectie' }, shared],
    ['site where none is registered', { ...connected, site: 'atelier' }, wordpress.origin],
    ['other version', { ...connected, schema: schema + '1' }, wordpress.origin],
    ['extra field', { ...connected, name: 'Elders' }, wordpress.origin],
    ['other kind', { ...connected, kind: 'ready' }, wordpress.origin],
    ['text', JSON.stringify(connected), wordpress.origin],
    ['nothing', undefined, wordpress.origin],
  ] as [string, unknown, string?, unknown?][])
    assert.deepEqual(answer(...message), [], name);
});

test('an export starts with a new handshake and ends with its own answer', async () => {
  const { link, sent, receive, kinds } = windows();
  const outcome = link.send(mycel, image);
  assert.deepEqual(kinds(), ['ready', 'ready']);
  receive(stored);
  receive(connected, wordpress.origin);
  receive({ ...connected, site: 'atelier-2' });
  await setImmediate();
  assert.deepEqual(kinds(), ['ready', 'ready'], 'another page does not get the image');

  receive({ ...connected, site: 'atelier' });
  await setImmediate();
  assert.deepEqual(sent.at(-1), {
    message: { schema, project, kind: 'export', ...image },
    origin: shared,
  });

  let done = false;
  void outcome.then(() => (done = true));
  receive({ ...connected, site: 'atelier' });
  receive({ ...stored, exportKey: keyFor('second version') });
  receive({ ...stored, project: 'pilot-collectie' });
  receive(stored, wordpress.origin);
  receive(stored, shared, {});
  receive({ ...refused, reason: 'anders' });
  receive({ ...refused, message: 'x'.repeat(301) });
  await setImmediate();
  assert.equal(done, false);
  receive(stored);
  assert.equal((await outcome).kind, 'stored');
});

test('a refusal carries its reason and the words of the CMS', async () => {
  for (const answer of [
    { ...refused, reason: 'signed-out' },
    { ...refused, message: 'x'.repeat(300) },
  ]) {
    const { link, receive } = windows();
    const outcome = link.send(wordpress, image);
    receive(connected, wordpress.origin);
    await setImmediate();
    receive(answer, wordpress.origin);
    const { reason, message } = (await outcome) as Extract<Outcome, { kind: 'refused' }>;
    assert.deepEqual({ ...answer, reason, message }, { message: undefined, ...answer });
  }
});

test('without a page nothing is sent, and without an answer the outcome is unknown', async (t) => {
  const { link, kinds, receive } = windows([wordpress]);
  const { timers } = (t as TestContext).mock;
  const first = link.send(wordpress, image);
  timers.tick(2_999);
  assert.deepEqual(kinds(), ['ready']);
  timers.tick(1);
  assert.deepEqual(await first, { kind: 'gone' });
  receive(connected, wordpress.origin);
  await setImmediate();
  assert.deepEqual(kinds(), ['ready']);

  const next = link.send(wordpress, image);
  receive(connected, wordpress.origin);
  await setImmediate();
  assert.deepEqual(kinds(), ['ready', 'ready', 'export']);
  let done = false;
  void next.then(() => (done = true));
  timers.tick(149_999);
  await setImmediate();
  assert.equal(done, false);
  timers.tick(1);
  assert.deepEqual(await next, { kind: 'refused', reason: 'unknown' });
});

test('the key keeps its revision until something changes, in the form WordPress stores', () => {
  const design = crypto.randomUUID();
  const key = createExportKeys(design);
  const keys = ['a', 'a', 'b', 'a', 'a'].map((value) => key(value));
  assert.deepEqual(
    keys,
    [1, 1, 2, 3, 3].map((revision) => `${design}.${revision}.vierkant`),
  );
  for (const value of keys)
    assert.match(value, /^[a-z0-9-]{1,80}\.[1-9][0-9]{0,6}\.[a-z0-9-]{1,40}$/);
});

test('alt text and file name follow the card', () => {
  assert.equal(altText(' Meer\n groen ', 'Doe  mee'), 'Meer groen. Doe mee');
  assert.equal(altText('Doe je mee?', 'Zaterdag'), 'Doe je mee? Zaterdag');
  assert.equal(altText('Meer groen', ' '), 'Meer groen');
  assert.equal(altText('', 'Zaterdag'), 'Zaterdag');
  assert.equal(fileName('Één café & ’t plein!'), 'een-cafe-t-plein.png');
  assert.equal(fileName('../../etc/passwd'), 'etc-passwd.png');
  assert.equal(fileName('مرحبا'), 'beeld.png');
  assert.equal(fileName('woord '.repeat(40)), 'woord-'.repeat(10).slice(0, -1) + '.png');
});
