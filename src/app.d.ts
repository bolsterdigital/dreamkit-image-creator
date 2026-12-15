// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Access } from './lib/server/access.ts';

declare global {
  namespace App {
    interface Locals {
      signedIn: boolean;
      access?: Access;
      /** Where a signed-out visitor continues at Dreamkit ID. */
      signIn?: string;
    }
  }
}

export {};
