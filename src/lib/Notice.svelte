<script lang="ts">
  import type { Snippet } from 'svelte';
  import { nl } from './i18n/nl.ts';

  let { title, children }: { title: string; children: Snippet } = $props();
</script>

<svelte:head><title>{title} · {nl.title}</title></svelte:head>
<main>
  <h1>{title}</h1>
  {@render children()}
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
</style>
