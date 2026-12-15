<script lang="ts">
  import type { Snippet } from 'svelte';
  import { nl } from './i18n/nl.ts';

  // Portal has no staging of its own; its production workspace lists the pilots.
  const portal = 'https://portal.dreamkit.eu/';
  let { title, children }: { title: string; children: Snippet } = $props();
</script>

<svelte:head><title>{title} · {nl.title}</title></svelte:head>
<main>
  <h1>{title}</h1>
  {@render children()}
  <p><a href={portal}>{nl.portal}</a></p>
</main>

<style>
  main {
    max-width: 38rem;
    width: 90%;
    margin: clamp(2rem, 8vw, 5rem) auto;
  }
  h1 {
    margin: 0 0 1rem;
    font-size: clamp(1.7rem, 3vw, 2.4rem);
    line-height: 1.15;
    letter-spacing: -0.04em;
  }
  main :global(a) {
    color: #4831ba;
  }
  main :global(a:hover) {
    color: #33218e;
  }
  main :global(a:focus-visible) {
    outline: 3px solid #11728d;
    outline-offset: 3px;
  }
</style>
