import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brake } from '../scripts/brake.ts';

/** A proxy that checks `limit` guesses, and after a pause `again` more. */
function proxy(limit: number, again: number, beyond = 429) {
  let left = limit;
  return {
    guess: async () =>
      left-- > 0 ? { status: 401, challenge: 'Basic realm="test"' } : { status: beyond },
    pause: async () => (left = again),
  };
}

test('the counterproof passes only when guesses stop, also after a pause', async () => {
  const good = proxy(300, 0);
  assert.equal(await brake(good.guess, 300, good.pause), 300);
  for (const [limit, again, beyond, reason] of [
    [Infinity, Infinity, 429, /Geen rem/],
    [300, 300, 429, /korte pauze/],
    [10, 0, 200, /Onverwacht antwoord/],
    [10, 0, 503, /Onverwacht antwoord/],
  ] as const) {
    const { guess, pause } = proxy(limit, again, beyond);
    await assert.rejects(brake(guess, 300, pause), reason);
  }
});
