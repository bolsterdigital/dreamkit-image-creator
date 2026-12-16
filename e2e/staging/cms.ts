// The two CMS pages under proof, each behind the same four questions.
import type { BrowserContext, Page } from '@playwright/test';
import type { Account } from './run.ts';

export interface Item {
  id: string;
  title?: string;
  alt?: string;
}
export interface Cms {
  kind: 'mycel' | 'wordpress';
  site: string;
  origin: string;
  project: string;
  /** The name the editor shows for this destination. */
  name: string;
  createPage: string;
  /** Opens the CMS and signs in there. The same call works in a second tab. */
  signIn(page: Page): Promise<void>;
  openButton(page: Page): ReturnType<Page['locator']>;
  links(page: Page): ReturnType<Page['locator']>;
  items(page: Page): Promise<Item[]>;
  endSession(context: BrowserContext): Promise<void>;
  /** The next upload reaches the CMS, but its answer gets lost on the way back. */
  loseAnswer(page: Page): Promise<void>;
}

export function wordpress(
  site: string,
  project: string,
  name: string,
  login: { user: string; password: string },
): Cms {
  const origin = `https://${site}.staging.dreamkit.eu`;
  return {
    kind: 'wordpress',
    ...{ site, origin, project, name },
    createPage: origin + '/wp-admin/upload.php?page=dreamkit-image-creator',
    async signIn(page) {
      await page.goto(origin + '/wp-login.php');
      const local = page.getByText('Inloggen met gebruikersnaam en wachtwoord');
      if (await local.count()) await local.first().click();
      await page.locator('#user_login').fill(login.user);
      await page.locator('#user_pass').fill(login.password);
      await page.locator('#wp-submit').click();
      await page.waitForURL(/wp-admin/);
    },
    openButton: (page) => page.locator('#wings-image-creator-open'),
    links: (page) => page.locator('#wings-image-creator-stored a'),
    // Media is public on these sites, so this also counts without a session.
    items: async (page) => {
      const query = '?per_page=100&_fields=id,title,alt_text&t=' + Date.now();
      const answer = await page.request.get(origin + '/wp-json/wp/v2/media' + query);
      const rows = (await answer.json()) as {
        id: number;
        title: { rendered: string };
        alt_text: string;
      }[];
      return rows.map((row) => ({
        id: String(row.id),
        title: row.title.rendered,
        alt: row.alt_text,
      }));
    },
    endSession: (context) => context.clearCookies({ domain: new URL(origin).hostname }),
    // The plugin looks the image up after an unclear answer, so that fails too.
    loseAnswer: (page) =>
      page.evaluate(() => {
        const real = window.fetch;
        let lost = false;
        window.fetch = async (...call) => {
          if (lost) {
            window.fetch = real;
            throw new TypeError('lost');
          }
          const answer = await real(...call);
          if (call[1]?.method !== 'POST') return answer;
          lost = true;
          throw new TypeError('lost');
        };
      }),
  };
}

export function mycel(
  site: string,
  project: string,
  name: string,
  signInWithId: (page: Page, account: Account, arrived: () => boolean) => Promise<string[]>,
  account: Account,
): Cms {
  const origin = 'https://admin.try.dreamkit.eu';
  const media = `/admin/${site}/media`;
  return {
    kind: 'mycel',
    ...{ site, origin, project, name },
    createPage: origin + media + '/create',
    async signIn(page) {
      await page.goto(`${origin}/admin/login?return=${encodeURIComponent(media)}`);
      await page.locator('main a[href*="start=1"]').click();
      await signInWithId(page, account, () => page.url() === origin + media);
    },
    openButton: (page) => page.getByRole('button', { name: 'Beeldmaker openen' }),
    links: (page) => page.locator('[data-results] li a'),
    // Media has no public list. A handful of proof images fits on one page.
    items: async (page) => {
      const html = await (await page.request.get(origin + media)).text();
      const ids = html.matchAll(new RegExp(`${media}/([0-9a-f-]{36})`, 'g'));
      return [...new Set([...ids].map((match) => match[1]!))].map((id) => ({ id }));
    },
    endSession: (context) => context.clearCookies({ name: 'mycel_session' }),
    loseAnswer: (page) =>
      page.evaluate(() => {
        const real = XMLHttpRequest.prototype.addEventListener;
        XMLHttpRequest.prototype.addEventListener = function (
          this: XMLHttpRequest,
          type: string,
          listener: EventListenerOrEventListenerObject,
        ) {
          if (type === 'load') real.call(this, type, () => this.dispatchEvent(new Event('error')));
          else real.call(this, type, listener);
          if (type === 'abort') XMLHttpRequest.prototype.addEventListener = real;
        } as typeof real;
      }),
  };
}
