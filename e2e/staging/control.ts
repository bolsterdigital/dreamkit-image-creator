// The control socket of dreamkit-auth's image-creator-proefaccounts.py
// (DKA-107). It takes the role of A away when asked with "revoke a" on the
// socket in PROEF_CONTROL_FD, and answers one line of JSON when it has read
// that back. Auth refuses a second request once the role is gone, so a
// repaired step gets the first success again instead of asking twice. A
// refusal or a lost answer is not kept: the next call asks again.
import { Socket } from 'node:net';

let control: Socket | undefined;
let revoked: Promise<string> | undefined;
let waiting: ((line: string) => void) | undefined;
let buffer = '';

function socket() {
  if (control && !control.destroyed) return control;
  const fd = Number(process.env.PROEF_CONTROL_FD);
  if (!process.env.PROEF_CONTROL_FD || !Number.isInteger(fd))
    throw new Error('PROEF_CONTROL_FD ontbreekt');
  control = new Socket({ fd, readable: true, writable: true });
  control.setEncoding('utf8');
  control.on('data', (chunk: string) => {
    buffer += chunk;
    for (let end = buffer.indexOf('\n'); end >= 0; end = buffer.indexOf('\n')) {
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 1);
      waiting?.(line);
    }
  });
  control.on('error', () => waiting?.(''));
  control.on('end', () => waiting?.(''));
  return control;
}

export interface Answer {
  ok?: boolean;
  utc?: string;
  error?: string;
  /** Only from image-creator-productieproef.py (DKA-112). */
  readback?: unknown;
  readbacks?: Record<string, unknown>;
}

const refusal = (request: string, why = 'zonder reden') =>
  new Error(`${request.startsWith('revoke') ? 'intrekken' : request} geweigerd: ${why}`);

/** One request, one line back. Never send the next before this one is settled. */
export function ask(request: string): Promise<Answer> {
  return new Promise<Answer>((resolve, reject) => {
    waiting = (line) => {
      waiting = undefined;
      if (!line) return reject(new Error('controlesocket dicht zonder antwoord'));
      try {
        const answer = JSON.parse(line) as Answer;
        if (answer.ok) resolve(answer);
        else reject(refusal(request, answer.error));
      } catch {
        reject(new Error('onleesbaar antwoord op de controlesocket'));
      }
    };
    try {
      socket().write(request + '\n');
    } catch (error) {
      waiting = undefined;
      reject(error);
    }
  });
}

/** Resolves with the time the role of A was gone, as dreamkit-auth read it back. */
export function revokeA(): Promise<string> {
  revoked ??= ask('revoke a')
    .then(({ utc }) => {
      if (!utc) throw refusal('revoke a');
      return utc;
    })
    .catch((error: unknown) => {
      revoked = undefined;
      throw error;
    });
  return revoked;
}

/** The time of an earlier revocation that succeeded, if there was one. */
export async function revokedA(): Promise<string | undefined> {
  return revoked?.catch(() => undefined);
}

export function closeControl() {
  control?.destroy();
}
