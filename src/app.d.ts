// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Access } from './lib/server/access.ts';
import type { Author } from './lib/server/brands.ts';

declare global {
  namespace App {
    interface Error {
      message: string;
      /**
       * `brand`: the project opens, but its brand management does not.
       * `form`: a posted value that no page of this app sends.
       */
      reason?: 'brand' | 'form';
    }
    interface Locals {
      signedIn: boolean;
      /** Who saves or publishes, from the session. */
      author?: Author;
      access?: Access;
      /** Where a signed-out visitor continues at Dreamkit ID. */
      signIn?: string;
    }
  }
}

export {};
