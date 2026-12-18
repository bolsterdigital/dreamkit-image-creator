// Hands an image to the CMS page that opened this window. The messages and the
// checks follow docs/reference/cms-export.md; the CMS side has an example in
// e2e/cms. Nothing here grants access: the CMS stores with its own session.
// The small variant, because this module goes to the browser.
import * as z from 'zod/mini';

export interface Destination {
  name: string;
  origin: string;
  /** Tells sites on one shared origin apart. */
  site?: string;
}

const schema = 'dreamkit.image-export/draft-1';
const handshakeTime = 3_000;
// Mycel gives up after 120 seconds, so an answer still has time to arrive.
const answerTime = 150_000;

const envelope = { schema: z.literal(schema), project: z.string() };
const answers = z.discriminatedUnion('kind', [
  z.strictObject({ ...envelope, kind: z.literal('connected'), site: z.optional(z.string()) }),
  z.strictObject({ ...envelope, kind: z.literal('stored'), exportKey: z.string() }),
  z.strictObject({
    ...envelope,
    kind: z.literal('refused'),
    exportKey: z.string(),
    reason: z.enum(['signed-out', 'forbidden', 'too-large', 'rejected', 'unknown']),
    message: z.optional(z.string().check(z.maxLength(300))),
  }),
]);
type Answer = z.infer<typeof answers>;

export interface Image {
  exportKey: string;
  file: File;
  title: string;
  alt: string;
}

export type Outcome =
  | { kind: 'stored' }
  /** The CMS page did not answer, so the image was not sent. */
  | { kind: 'gone' }
  | Pick<Extract<Answer, { kind: 'refused' }>, 'kind' | 'reason' | 'message'>;

export function createLink(
  own: Pick<Window, 'addEventListener' | 'removeEventListener'>,
  opener: Pick<Window, 'postMessage'>,
  project: string,
  destinations: Destination[],
) {
  /**
   * The answer in a message, or nothing when it is not from the opener about this
   * project. The caller still compares `from` with a registered destination.
   */
  function read({ source, origin, data }: MessageEvent): (Answer & { from: string }) | undefined {
    if (source !== opener) return;
    const { data: answer } = answers.safeParse(data);
    if (answer?.project === project) return { ...answer, from: origin };
  }

  /** The browser only delivers this while the opener still has that origin. */
  function post(origin: string, message: object) {
    opener.postMessage({ schema, project, ...message }, origin);
  }

  function announce() {
    for (const origin of new Set(destinations.map((known) => known.origin)))
      post(origin, { kind: 'ready' });
  }

  function connected(answer: ReturnType<typeof read>) {
    if (answer?.kind === 'connected')
      return destinations.find(
        ({ origin, site }) => origin === answer.from && site === answer.site,
      );
  }

  function listen(use: (answer: ReturnType<typeof read>) => void) {
    const listener = (event: MessageEvent) => use(read(event));
    own.addEventListener('message', listener);
    return () => own.removeEventListener('message', listener);
  }

  /** The first answer that fits, or nothing when the time is up. */
  function wait<T>(time: number, pick: (answer: ReturnType<typeof read>) => T | undefined) {
    return new Promise<T | undefined>((resolve) => {
      const finish = (result?: T) => {
        clearTimeout(timer);
        stop();
        resolve(result);
      };
      const timer = setTimeout(finish, time);
      const stop = listen((answer) => {
        const result = pick(answer);
        if (result !== undefined) finish(result);
      });
    });
  }

  return {
    /** Tells the CMS page that the editor is open and reports where it belongs. */
    connect(found: (destination: Destination) => void) {
      const stop = listen((answer) => {
        const destination = connected(answer);
        if (!destination) return;
        stop();
        found(destination);
      });
      announce();
      return stop;
    },

    /** Sends to the destination the user saw, after a fresh sign that it is still there. */
    async send(destination: Destination, image: Image): Promise<Outcome> {
      const there = wait(handshakeTime, (answer) => connected(answer) === destination || undefined);
      announce();
      if (!(await there)) return { kind: 'gone' };
      const result = wait<Outcome>(answerTime, (answer) => {
        if (!answer || answer.kind === 'connected') return;
        if (answer.from === destination.origin && answer.exportKey === image.exportKey)
          return answer;
      });
      post(destination.origin, { kind: 'export', ...image });
      return (await result) ?? { kind: 'refused', reason: 'unknown' };
    },
  };
}

export type Link = ReturnType<typeof createLink>;

/** Numbers the versions of one design. A repeat without changes keeps its key. */
export function createExportKeys(design: string) {
  let revision = 0;
  let previous: string | undefined;
  return (content: string, format: 'vierkant' | 'staand' = 'vierkant') => {
    if (content !== previous) revision++;
    previous = content;
    return `${design}.${revision}.${format}`;
  };
}

/** The card joins white space as well, so line breaks carry no meaning. */
export function oneLine(text: string) {
  return text.trim().replace(/\s+/g, ' ');
}

export function altText(title: string, caption: string) {
  const [first, second] = [oneLine(title), oneLine(caption)];
  if (!first || !second) return first || second;
  return first + (/[.!?…:]$/.test(first) ? ' ' : '. ') + second;
}

export function fileName(title: string) {
  const name = title
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-|-$/g, '');
  return (name || 'beeld') + '.png';
}
