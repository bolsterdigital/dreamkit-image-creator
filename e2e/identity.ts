// Signing in at Dreamkit ID with a proof account, shared by the staging proof
// and the production proof. Nothing here may print what it typed.
import type { Page } from '@playwright/test';
import { createHmac } from 'node:crypto';

export interface Account {
  id: string;
  /** "a", "b" or "c": which of the proof accounts this is. */
  key: string;
  email: string;
  /** The login name at the provider, when it is not the e-mail address. */
  loginName?: string;
  password: string;
  totpSecret: string;
  /** The last thirty seconds a code was used in. Dreamkit ID takes each code once. */
  used?: number;
}

/** Playwright quotes what it typed, so nothing leaves this process unread. */
export function redact(text: string, secrets: string[]) {
  for (const secret of secrets) if (secret.length > 1) text = text.replaceAll(secret, '[geheim]');
  return text.replace(/\b\d{6}\b/g, '[code]').replace(/\?[^\s"']+/g, '?…');
}

async function totp(account: Account) {
  const period = () => Math.floor(Date.now() / 30_000);
  while (period() === account.used || Date.now() % 30_000 > 26_000)
    await new Promise((resolve) => setTimeout(resolve, 250));
  account.used = period();
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...account.totpSecret.replace(/=+$/, '')]
    .map((letter) => alphabet.indexOf(letter).toString(2).padStart(5, '0'))
    .join('');
  const key = Buffer.from(bits.match(/.{8}/g)!.map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(account.used));
  const digest = createHmac('sha1', key).update(counter).digest();
  const code = (digest.readUInt32BE(digest[19]! & 15) & 0x7fffffff) % 1_000_000;
  return String(code).padStart(6, '0');
}

/** Answers Dreamkit ID until the page is where it should be. */
export async function signIn(
  page: Page,
  account: Account,
  arrived: () => Promise<boolean>,
  rehearse = false,
) {
  const done: string[] = [];
  const fields: [string, () => string | Promise<string>][] = [
    ['#loginName', () => account.loginName ?? account.email],
    ['#password', () => account.password],
    ['#code', () => totp(account)],
  ];
  for (const until = Date.now() + 100_000; Date.now() < until; await page.waitForTimeout(200)) {
    if (await arrived()) return done;
    if (rehearse) {
      const link = page.getByRole('link', { name: 'Account ' + account.id });
      if (await link.count()) await link.click();
      continue;
    }
    if (new URL(page.url()).origin !== 'https://auth.dreamkit.eu') continue;
    const chooser = page.locator('button', { hasText: account.email });
    if (!done.includes('chooser') && (await chooser.count()) === 1) {
      done.push('chooser');
      await chooser.click();
      continue;
    }
    for (const [field, value] of fields) {
      const box = page.locator(field);
      if (done.includes(field) || !(await box.isVisible())) continue;
      done.push(field);
      await box.fill(await value());
      await box.press('Enter');
      break;
    }
  }
  throw new Error(`aanmelden liep vast na ${done.join(', ') || 'niets'}`);
}
