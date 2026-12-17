<script lang="ts">
  import { maxFontBytes } from '#lib/brand/fonts.ts';
  import { nl } from '#lib/i18n/nl.ts';

  let { data, form } = $props();
  const t = nl.brand.fonts;
  const formats = { woff2: 'WOFF2', woff: 'WOFF', truetype: 'TTF', opentype: 'OTF' };
  const fields = {
    file: 'bestand',
    family: 'familie',
    weight: 'gewicht',
    license: 'licentie',
    confirm: 'bevestiging',
  } as const;
  /** A file the browser cannot read as a font, found before it is sent. */
  let local = $state('');
  const problems = $derived<Record<string, string>>({
    ...(form?.problems ?? {}),
    ...(local ? { file: local } : {}),
  });
  const listed = $derived(
    Object.entries(problems).filter(([field]) => field in fields) as [
      keyof typeof fields,
      string,
    ][],
  );

  async function check(event: Event & { currentTarget: HTMLInputElement }) {
    local = '';
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (file.size > maxFontBytes) return void (local = t.problems.large);
    try {
      await new FontFace('dk-check', await file.arrayBuffer()).load();
    } catch {
      local = t.problems.broken;
    }
  }

  const describe = (field: keyof typeof fields, hint?: string) =>
    [problems[field] && `${fields[field]}-problem`, hint].filter(Boolean).join(' ') || undefined;
</script>

<svelte:head><title>{t.title} · {nl.title}</title></svelte:head>
<h1>{t.title}</h1>
<p class="lead">{t.lead}</p>
<p class="notice" role="status">
  {data.added ? t.added(data.added.family, data.added.weight) : ''}
</p>

<h2>{t.list}</h2>
{#if data.fonts.length}
  <ul class="listing fonts">
    {#each data.fonts as font (font.id)}
      <li>
        <div>
          <strong>{font.family}, {nl.brand.weight(font.weight)}</strong>
          <span class="meta">
            {t.meta(formats[font.format], nl.brand.fullDate(font.uploadedAt), font.uploadedByName)}
          </span>
          <span class="meta">{t.license}: {font.license}</span>
        </div>
      </li>
    {/each}
  </ul>
{:else}
  <p>{t.none}</p>
{/if}

<h2 id="toevoegen">{t.add}</h2>
{#if listed.length}
  <div class="summary" role="alert">
    <h2>{nl.brand.edit.summary}</h2>
    <ul>
      {#each listed as [field, text] (field)}
        <li><a href="#{fields[field]}">{text}</a></li>
      {/each}
    </ul>
  </div>
{/if}
<form
  method="POST"
  enctype="multipart/form-data"
  class="upload"
  novalidate
  onsubmit={(event) => local && event.preventDefault()}
>
  <div class="field">
    <label for="bestand">{t.file}</label>
    <span class="hint" id="bestand-hint">{t.fileHint}</span>
    {#if problems.file}<p class="problem" id="bestand-problem">{problems.file}</p>{/if}
    <input
      id="bestand"
      type="file"
      name="file"
      accept=".woff2,.woff,.ttf,.otf,font/woff2,font/woff,font/ttf,font/otf"
      onchange={check}
      aria-invalid={problems.file ? 'true' : undefined}
      aria-describedby={describe('file', 'bestand-hint')}
    />
  </div>
  <div class="field">
    <label for="familie">{t.family}</label>
    <span class="hint" id="familie-hint">{t.familyHint}</span>
    {#if problems.family}<p class="problem" id="familie-problem">{problems.family}</p>{/if}
    <input
      id="familie"
      name="family"
      maxlength="100"
      value={form?.values?.family ?? ''}
      aria-invalid={problems.family ? 'true' : undefined}
      aria-describedby={describe('family', 'familie-hint')}
    />
  </div>
  <div class="field">
    <label for="gewicht">{nl.brand.edit.weight}</label>
    {#if problems.weight}<p class="problem" id="gewicht-problem">{problems.weight}</p>{/if}
    <select
      id="gewicht"
      name="weight"
      value={form?.values?.weight || '400'}
      aria-invalid={problems.weight ? 'true' : undefined}
      aria-describedby={describe('weight')}
    >
      {#each data.weights as weight (weight)}
        <option value={String(weight)}>{nl.brand.weight(weight)}</option>
      {/each}
    </select>
  </div>
  <div class="field">
    <label for="licentie">{t.license}</label>
    <span class="hint" id="licentie-hint">{t.licenseHint}</span>
    {#if problems.license}<p class="problem" id="licentie-problem">{problems.license}</p>{/if}
    <textarea
      id="licentie"
      name="license"
      rows="3"
      maxlength="500"
      value={form?.values?.license ?? ''}
      aria-invalid={problems.license ? 'true' : undefined}
      aria-describedby={describe('license', 'licentie-hint')}></textarea>
  </div>
  {#if problems.confirm}<p class="problem" id="bevestiging-problem">{problems.confirm}</p>{/if}
  <label class="check">
    <input
      id="bevestiging"
      type="checkbox"
      name="confirm"
      aria-invalid={problems.confirm ? 'true' : undefined}
      aria-describedby={describe('confirm')}
    />
    {t.confirm}
  </label>
  <div class="actions">
    <button class="button primary">{t.add}</button>
    <a href="/projects/{data.project.key}/huisstijl">{t.back}</a>
  </div>
</form>

<style>
  .fonts > li > div {
    display: grid;
    gap: 0.15rem;
    overflow-wrap: anywhere;
  }
  .upload {
    max-width: 34rem;
  }
  .summary h2 {
    margin-top: 0;
  }
</style>
