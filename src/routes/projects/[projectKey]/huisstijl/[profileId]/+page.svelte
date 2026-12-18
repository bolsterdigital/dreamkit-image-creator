<script lang="ts">
  import { untrack } from 'svelte';
  import Preview from '#lib/brand/Preview.svelte';
  import {
    readContent,
    uploadedFamilies,
    valuesOf,
    weightsFor,
    type FormValues,
  } from '#lib/brand/form.ts';
  import { FONTS } from '#lib/brand/fonts.ts';
  import { compose, contrastNote, type Problem } from '#lib/brand/publish.ts';
  import { nl } from '#lib/i18n/nl.ts';

  let { data, form } = $props();
  const t = nl.brand;
  const base = $derived(`/projects/${data.project.key}/huisstijl`);
  const draft = $derived(data.profile.draft);
  // The form starts as the server last showed it: as posted after a refusal,
  // otherwise the saved draft. A reload starts again from the draft.
  let values = $state<FormValues>(
    untrack(() => ({ ...valuesOf(data.profile.draft.content), ...(form?.values ?? {}) })),
  );
  // Another profile, or a newer draft of this one, starts the form again.
  let shown = untrack(() => `${data.profile.id} ${data.profile.draft.version}`);
  $effect.pre(() => {
    const now = `${data.profile.id} ${data.profile.draft.version}`;
    if (now === shown) return;
    shown = now;
    values = { ...valuesOf(data.profile.draft.content), ...(form?.values ?? {}) };
  });
  let previewTitle = $state(t.edit.sampleTitle);
  let previewCaption = $state(t.edit.sampleCaption);

  const problems = $derived<Problem[]>(form?.problems ?? []);
  const problemAt = (field: string) => problems.find((problem) => problem.field === field);
  const read = $derived(readContent(values, data.uploads, data.logos));
  const preview = $derived(
    read.problems.length ? undefined : compose(data.profile.id, 1, read.content),
  );
  const families = $derived(uploadedFamilies(data.uploads));
  const catalogue = Object.entries(FONTS).sort(([, a], [, b]) => a.family.localeCompare(b.family));
  const status = $derived.by(() => {
    if (data.saved) return t.edit.saved;
    if (data.usedRevision) return t.edit.usedRevision(data.usedRevision);
    return '';
  });

  const isHex = (value: string) => /^#[0-9A-F]{6}$/.test(value);
  function pairNote(prefix: 'primary' | 'secondary') {
    const pair = read.content.colors[prefix];
    if (pair && isHex(pair.background) && isHex(pair.foreground))
      return contrastNote(pair.background, pair.foreground);
  }

  /** A new family keeps the weight it can, or else the nearest one it has. */
  function chooseFamily(role: 'heading' | 'body', choice: string) {
    values[role + '.font'] = choice;
    const weights = weightsFor(choice, data.uploads);
    const weight = Number(values[role + '.weight']);
    if (!weights.length || weights.includes(weight)) return;
    const nearest = weights.reduce((a, b) => (Math.abs(b - weight) < Math.abs(a - weight) ? b : a));
    values[role + '.weight'] = String(nearest);
  }

  const described = (...ids: (string | false | undefined)[]) =>
    ids.filter(Boolean).join(' ') || undefined;
</script>

<svelte:head><title>{read.content.name || draft.content.name} · {nl.title}</title></svelte:head>
<h1>{draft.content.name}</h1>
<p class="notice" role="status">{status}</p>

{#if form?.conflict}
  <div class="summary" role="alert">
    <p>{t.edit.conflict}</p>
    <form method="GET" action={`${base}/${data.profile.id}`} data-sveltekit-reload>
      <button class="button">{t.edit.reload}</button>
    </form>
  </div>
{:else if problems.length}
  <div class="summary" role="alert" tabindex="-1">
    <h2>{t.edit.summary}</h2>
    <ul>
      {#each problems as problem (problem.field)}
        <li><a href="#{problem.field}">{problem.label}: {problem.text}</a></li>
      {/each}
    </ul>
  </div>
{/if}

<div class="edit">
  <form method="POST" action="?/save" id="profile" novalidate>
    <input type="hidden" name="version" value={draft.version} />
    <div class="field">
      <label for="naam">{t.fieldGroups.name}</label>
      {#if problemAt('naam')}<p class="problem" id="naam-problem">{problemAt('naam')?.text}</p>{/if}
      <input
        id="naam"
        name="name"
        maxlength="120"
        bind:value={values.name}
        aria-invalid={problemAt('naam') ? 'true' : undefined}
        aria-describedby={problemAt('naam') ? 'naam-problem' : undefined}
      />
    </div>

    <h2>{t.edit.colors}</h2>
    {#snippet pair(prefix: 'primary' | 'secondary')}
      {@const note = pairNote(prefix)}
      <fieldset>
        <legend>{t.fieldGroups[prefix]}</legend>
        {#each ['background', 'foreground'] as const as part (part)}
          {@const field = `${prefix}-${part}`}
          {@const name = `${prefix}.${part}`}
          {@const label = t.fieldGroups[part]}
          {@const problem = problemAt(field)}
          <div class="field">
            <span class="label" id="{field}-label">{label}</span>
            {#if problem}<p class="problem" id="{field}-problem">{problem.text}</p>{/if}
            <div class="color">
              <input
                type="color"
                aria-label={t.edit.picker(label)}
                aria-describedby="{field}-label"
                value={/^#[0-9a-f]{6}$/i.test(values[name] ?? '')
                  ? values[name]!.toLowerCase()
                  : '#000000'}
                oninput={(event) => (values[name] = event.currentTarget.value.toUpperCase())}
              />
              <input
                id={field}
                {name}
                aria-label={t.edit.hex(label)}
                maxlength="7"
                spellcheck="false"
                autocomplete="off"
                bind:value={values[name]}
                aria-invalid={problem ? 'true' : undefined}
                aria-describedby={described(problem && `${field}-problem`, `${prefix}-contrast`)}
              />
            </div>
          </div>
        {/each}
        <p class="contrast" id="{prefix}-contrast" class:low={note && !note.ok}>
          {note?.text ?? ''}
        </p>
      </fieldset>
    {/snippet}
    {@render pair('primary')}
    <label class="check">
      <input
        type="checkbox"
        name="useSecondary"
        checked={!!values.useSecondary}
        onchange={(event) => (values.useSecondary = event.currentTarget.checked ? 'on' : '')}
      />
      {t.edit.useSecondary}
    </label>
    {#if values.useSecondary}{@render pair('secondary')}{/if}

    <h2>{t.edit.fonts}</h2>
    {#each ['heading', 'body'] as const as role (role)}
      {@const choice = values[`${role}.font`] ?? ''}
      {@const problem = problemAt(`${role}-font`) ?? problemAt(`${role}-weight`)}
      <fieldset>
        <legend>{t.fieldGroups[role]}</legend>
        {#if problem}<p class="problem" id="{role}-problem">{problem.text}</p>{/if}
        <div class="field">
          <label for="{role}-font">{t.edit.font}</label>
          <select
            id="{role}-font"
            name="{role}.font"
            value={choice}
            onchange={(event) => chooseFamily(role, event.currentTarget.value)}
            aria-invalid={problem ? 'true' : undefined}
            aria-describedby={problem ? `${role}-problem` : undefined}
          >
            <optgroup label={t.edit.catalogue}>
              {#each catalogue as [key, font] (key)}
                <option value="catalog:{key}">{font.family}</option>
              {/each}
            </optgroup>
            {#if families.length}
              <optgroup label={t.edit.own}>
                {#each families as family (family)}
                  <option value="upload:{family}">{family}</option>
                {/each}
              </optgroup>
            {/if}
          </select>
        </div>
        <div class="field">
          <label for="{role}-weight">{t.edit.weight}</label>
          <select id="{role}-weight" name="{role}.weight" bind:value={values[`${role}.weight`]}>
            {#each weightsFor(choice, data.uploads) as weight (weight)}
              <option value={String(weight)}>{t.weight(weight)}</option>
            {/each}
          </select>
        </div>
      </fieldset>
    {/each}
    <p class="hint">
      {t.edit.ownHint} <a href="{base}/lettertypen">{t.overview.fonts}</a>.
    </p>

    <div class="field">
      <label for="logo">Logo</label>
      <select id="logo" name="logo" bind:value={values.logo}>
        <option value="">Geen logo</option>
        {#each data.logos as logo}
          <option value={logo.id}>{logo.id} ({logo.width} × {logo.height})</option>
        {/each}
      </select>
      <p><a href="{base}/logos">Logo toevoegen</a></p>
    </div>
    <div class="actions">
      <button class="button">{t.edit.save}</button>
      <button class="button primary" formaction="?/review">{t.edit.publish}</button>
    </div>
  </form>

  <section class="preview" aria-label={t.edit.preview}>
    <Preview
      projectKey={data.project.key}
      profile={preview}
      title={previewTitle}
      caption={previewCaption}
      label={t.edit.preview}
    />
    <div class="field">
      <label for="voorbeeldtitel">{t.edit.previewTitle}</label>
      <input id="voorbeeldtitel" bind:value={previewTitle} aria-describedby="voorbeeld-hint" />
    </div>
    <div class="field">
      <label for="voorbeeldtekst">{t.edit.previewCaption}</label>
      <input id="voorbeeldtekst" bind:value={previewCaption} aria-describedby="voorbeeld-hint" />
    </div>
    <p class="hint" id="voorbeeld-hint">{t.edit.previewHint}</p>
  </section>
</div>

{#if data.profile.revisions.length}
  <details>
    <summary>{t.edit.revisions(data.profile.revisions.length)}</summary>
    <ul class="listing">
      {#each data.profile.revisions as revision (revision.revision)}
        <li>
          <span>
            {t.edit.revision(
              revision.revision,
              t.fullDate(revision.publishedAt),
              revision.publishedByName,
            )}
          </span>
          <form method="POST" action="?/revision">
            <input type="hidden" name="revision" value={revision.revision} />
            <input type="hidden" name="version" value={draft.version} />
            <button class="button">{t.edit.useRevision}</button>
          </form>
        </li>
      {/each}
    </ul>
  </details>
{/if}

<div class="archive">
  <a class="button" href="{base}/{data.profile.id}/archiveren">{t.edit.archive}</a>
</div>

<style>
  .edit {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 4vw;
    align-items: start;
  }
  .edit h2:first-of-type {
    margin-top: 1.5rem;
  }
  .label {
    font-weight: 700;
  }
  .color {
    display: flex;
    gap: 0.6rem;
  }
  .color input[type='color'] {
    flex: none;
    width: 48px;
    height: 48px;
    padding: 2px;
    border: 1px solid #858594;
    border-radius: 0.6rem;
    background: white;
    cursor: pointer;
  }
  .contrast {
    margin: -0.25rem 0 1rem;
  }
  .contrast.low {
    color: #a12520;
    font-weight: 700;
  }
  .preview {
    position: sticky;
    top: 1rem;
  }
  .preview .field:first-of-type {
    margin-top: 1.25rem;
  }
  .archive {
    margin-top: 3rem;
    padding-top: 1.5rem;
    border-top: 1px solid #dedde3;
  }
  @media (max-width: 54rem) {
    .edit {
      grid-template-columns: minmax(0, 1fr);
      max-width: 34rem;
    }
    .preview {
      position: static;
    }
  }
</style>
