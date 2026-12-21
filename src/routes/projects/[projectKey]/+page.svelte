<script lang="ts">
  import { nl } from '#lib/i18n/nl.ts';
  import Editor from './Editor.svelte';

  let { data } = $props();
  const { project, profiles, destinations } = $derived(data);
</script>

<svelte:head><title>{data.name} · {nl.title}</title></svelte:head>
{#if profiles.length}
  {#key project.key}
    <Editor
      projectKey={project.key}
      profiles={[profiles[0]!, ...profiles.slice(1)]}
      {destinations}
      analytics={data.analytics}
    />
  {/key}
{:else}
  <main>
    <h1>{nl.brand.empty.title}</h1>
    {#if project.brandAdmin}
      <p>
        {nl.brand.empty.admin}
        <a href="/projects/{project.key}/huisstijl">{nl.brand.nav.brand}</a>.
      </p>
    {:else}
      <p>{nl.brand.empty.editor}</p>
    {/if}
  </main>
{/if}

<style>
  main {
    max-width: 38rem;
    width: 90%;
    margin: 1.5rem auto 5vw;
  }
  h1 {
    font-size: clamp(1.7rem, 3vw, 2.4rem);
    line-height: 1.15;
    letter-spacing: -0.04em;
    margin: 0 0 1rem;
  }
  a {
    color: #4831ba;
  }
  a:focus-visible {
    outline: 3px solid #11728d;
    outline-offset: 3px;
  }
</style>
