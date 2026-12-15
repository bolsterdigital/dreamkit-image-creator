// The Node adapter produces the same server entry point for local smoke tests
// and Coolify. A Mycel embed would require a separately reviewed framing policy.
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter(),
      compilerOptions: { runes: true },
      // hooks.server.ts adds form-action, which depends on the runtime issuer.
      csp: {
        mode: 'auto',
        directives: {
          'default-src': ['self'],
          'frame-ancestors': ['none'],
          'base-uri': ['self'],
        },
      },
    }),
  ],
});
