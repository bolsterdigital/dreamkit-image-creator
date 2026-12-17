<script lang="ts">
  import Preview from '#lib/brand/Preview.svelte';
  import { nl } from '#lib/i18n/nl.ts';

  let { data, form } = $props();
  const t = nl.brand;
  const edit = $derived(`/projects/${data.project.key}/huisstijl/${data.profileId}`);
  const problems = $derived(form?.problems ?? data.problems);
  const sample = { title: t.edit.sampleTitle, caption: t.edit.sampleCaption };
</script>

<svelte:head><title>{t.publish.title(data.next.revision)} · {nl.title}</title></svelte:head>
<h1>{t.publish.title(data.next.revision)}</h1>
<p class="lead">{data.next.name}</p>

{#if form?.conflict}
  <div class="summary" role="alert">
    <p>{t.edit.conflict}</p>
    <form method="GET" data-sveltekit-reload>
      <button class="button">{t.edit.reload}</button>
    </form>
  </div>
{/if}

<div class="compare" class:single={!data.current}>
  {#if data.current}
    <Preview
      projectKey={data.project.key}
      profile={data.current}
      {...sample}
      label={t.publish.current(data.current.revision)}
    />
  {/if}
  <Preview
    projectKey={data.project.key}
    profile={data.next}
    {...sample}
    label={t.publish.next(data.next.revision)}
  />
</div>

{#if data.current}
  <h2>{t.publish.changes}</h2>
  {#if data.changes.length}
    <ul class="changes">
      {#each data.changes as change (change)}<li>{change}</li>{/each}
    </ul>
  {/if}
{:else}
  <p>{t.publish.first}</p>
{/if}

{#if problems.length}
  <div class="summary" role="alert">
    <h2>{t.publish.problems}</h2>
    <ul>
      {#each problems as problem (problem.field + problem.text)}
        <li><a href="{edit}#{problem.field}">{problem.label}: {problem.text}</a></li>
      {/each}
    </ul>
  </div>
  <div class="actions"><a href={edit}>{t.publish.back}</a></div>
{:else}
  <form method="POST" class="actions">
    <input type="hidden" name="version" value={data.version} />
    <button class="button primary">{t.publish.submit(data.next.revision)}</button>
    <a href={edit}>{t.publish.back}</a>
  </form>
{/if}

<style>
  .compare {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem;
    max-width: 56rem;
    margin: 1rem 0 0;
  }
  .compare.single {
    grid-template-columns: minmax(0, 1fr);
    max-width: 27rem;
  }
  .changes {
    max-width: 40rem;
    padding-left: 1.25rem;
    overflow-wrap: break-word;
  }
  form.actions,
  .summary {
    margin-top: 1.5rem;
  }
  @media (max-width: 40rem) {
    .compare {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
