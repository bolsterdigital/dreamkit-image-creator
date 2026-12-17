// The control socket of dreamkit-auth's image-creator-proefaccounts.py
// (DKA-107). It takes the role of A away once, when asked with "revoke a" on
// the socket in PROEF_CONTROL_FD, and answers one line of JSON when it has
// read that back. A second request is refused, so a repaired step gets the
// first answer again instead of asking twice.
import { Socket } from 'node:net';

let control: Socket | undefined;
let revoked: Promise<string> | undefined;

/** Resolves with the time the role of A was gone, as dreamkit-auth read it back. */
export function revokeA(): Promise<string> {
  revoked ??= new Promise<string>((resolve, reject) => {
    const fd = Number(process.env.PROEF_CONTROL_FD);
    if (!process.env.PROEF_CONTROL_FD || !Number.isInteger(fd))
      return reject(new Error('PROEF_CONTROL_FD ontbreekt'));
    control = new Socket({ fd, readable: true, writable: true });
    control.setEncoding('utf8');
    let buffer = '';
    control.on('data', (chunk: string) => {
      buffer += chunk;
      const end = buffer.indexOf('\n');
      if (end < 0) return;
      try {
        const answer = JSON.parse(buffer.slice(0, end)) as {
          ok?: boolean;
          utc?: string;
          error?: string;
        };
        if (answer.ok && answer.utc) resolve(answer.utc);
        else reject(new Error('intrekken geweigerd: ' + (answer.error ?? 'zonder reden')));
      } catch {
        reject(new Error('onleesbaar antwoord op de controlesocket'));
      }
    });
    control.once('error', reject);
    control.once('end', () => reject(new Error('controlesocket dicht zonder antwoord')));
    control.write('revoke a\n');
  });
  return revoked;
}

export function closeControl() {
  control?.destroy();
}
