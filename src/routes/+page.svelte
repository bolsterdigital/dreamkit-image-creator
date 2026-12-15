<script lang="ts">
  import { nl } from '../lib/i18n/nl';
</script>

<svelte:head>
  <title>{nl.title}</title>
</svelte:head>

<main>
  <h1>{nl.title}</h1>
  <p>{nl.status}</p>
</main>

<style>
  main {
    margin: 3rem auto;
    max-width: 42rem;
    padding-inline: 1.25rem;
    font-family: system-ui, sans-serif;
  }
</style>
