<script lang="ts">
  import { onMount } from 'svelte';
  import type { FontFailure } from '#lib/brand/load-fonts.ts';
  import Preview from '#lib/brand/Preview.svelte';
  import { problem, type Problem } from '#lib/brand/publish.ts';
  import { nl } from '#lib/i18n/nl.ts';

  let { data, form } = $props();
  const t = nl.brand;
  const edit = $derived(`/projects/${data.project.key}/huisstijl/${data.profileId}`);
  const sample = { title: t.edit.sampleTitle, caption: t.edit.sampleCaption };

  // The server only checks the first bytes of a font file; whether the browser
  // can read it shows here. Until it has, a press of the button waits.
  let ready = $state(false);
  onMount(() => (ready = true));
  let fonts = $state<Problem[]>();
  let waiting = false;
  let publishForm = $state<HTMLFormElement>();
  const problems = $derived([...(form?.problems ?? data.problems), ...(fonts ?? [])]);

  function checked(failures: { role: 'heading' | 'body' | 'logo'; kind: FontFailure }[]) {
    fonts = failures.map(({ role, kind }) =>
      problem(
        role === 'logo' ? 'logo' : `${role}-font`,
        role === 'logo'
          ? 'Het logo kan niet worden gelezen.'
          : kind === 'unreadable'
            ? t.problems.fontUnreadable
            : t.problems.fontUnavailable,
      ),
    );
    if (waiting && !fonts.length) publishForm?.requestSubmit();
    waiting = false;
  }

  function hold(event: SubmitEvent) {
    if (fonts?.length === 0) return;
    event.preventDefault();
    waiting = !fonts;
  }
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
    onfonts={checked}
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
  <form method="POST" class="actions" bind:this={publishForm} onsubmit={hold}>
    <input type="hidden" name="version" value={data.version} />
    <noscript>
      <button class="button primary">{t.publish.submit(data.next.revision)}</button>
    </noscript>
    <button class="button primary interactive" disabled={!ready}>
      {t.publish.submit(data.next.revision)}
    </button>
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
  .actions .button.primary:disabled {
    background: #646475;
    border-color: #646475;
    cursor: default;
    transform: none;
  }
  @media (scripting: none) {
    .actions .interactive {
      display: none;
    }
    noscript {
      display: contents;
    }
  }
  @media (max-width: 40rem) {
    .compare {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
