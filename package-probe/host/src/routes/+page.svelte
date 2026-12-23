<script lang="ts">
  import {
    Editor,
    nl,
    en,
    draftBrandProfile,
    type ExportImage,
    type EditorActions,
    type PhotoPicker,
  } from 'dreamkit-image-editor';
  import type { FontResolver } from 'dreamkit-image-editor';
  import fixture from './profiles.json';

  let { data } = $props();
  const messages = $derived(data.language === 'en' ? en : nl);
  const english = $derived(data.language === 'en');
  const profiles = [
    draftBrandProfile.parse(fixture[0]),
    draftBrandProfile.parse(fixture[1]),
  ] as const;
  let context = $state(0);
  let saved = $state('');
  const font: FontResolver = async (font) =>
    font.face.kind === 'asset'
      ? {
          bytes: await fetch('/own.woff2').then((r) => r.arrayBuffer()),
          weight: String(font.weight),
        }
      : { url: '/inter.woff2', weight: '100 900' };
  async function save(image: ExportImage) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', image.bytes));
    saved = Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('');
    return { message: english ? 'Saved locally' : 'Lokaal opgeslagen' };
  }
  async function choose(picker: PhotoPicker) {
    const photo = await fetch('/photo.png').then((r) => r.blob());
    await picker.select(new File([photo], 'photo.png', { type: 'image/png' }));
  }
</script>

<main lang={data.language}>
  <h1>{messages.heading}</h1>
  <p>{english ? 'Package consumer' : 'Pakketconsument'}</p>
  <button
    type="button"
    onclick={() => {
      context++;
      saved = '';
    }}
  >
    {english ? 'Change site' : 'Andere site'}
  </button>
  {#snippet photoPicker(picker: PhotoPicker)}
    <div class="picker-actions">
      <button type="button" disabled={picker.busy} onclick={() => choose(picker)}>
        {english ? 'Choose from media' : 'Kies uit Media'}
      </button>
      {#if picker.name || picker.loading}<button
          type="button"
          disabled={picker.busy}
          onclick={picker.remove}
        >
          {messages.remove}
        </button>{/if}
    </div>
    {#if picker.name}<p>{picker.name}</p>{/if}
  {/snippet}
  {#snippet hostActions(actions: EditorActions)}
    <div class="picker-actions">
      {#if actions.save}<button
          type="button"
          disabled={actions.save.disabled}
          aria-disabled={actions.save.busy}
          aria-describedby={actions.save.descriptionId}
          onclick={actions.save.run}
        >
          {actions.save.label}
        </button>{/if}
      <button type="button" disabled={actions.download.disabled} onclick={actions.download.run}>
        {actions.download.label}
      </button>
    </div>
  {/snippet}
  <Editor
    contextKey={String(context)}
    showHeading={false}
    profiles={[...profiles]}
    {messages}
    resolveFont={font}
    resolveLogo={() => fetch('/logo.png').then((r) => r.blob())}
    {photoPicker}
    actions={english ? hostActions : undefined}
    saveAction={{
      label: english ? 'Save to media' : 'Zet in Media',
      busyLabel: english ? 'Saving…' : 'Bezig met opslaan…',
      save,
    }}
  />
  <output data-testid="saved-hash">{saved}</output>
</main>

<style>
  :global(body) {
    margin: 0;
    font:
      1rem/1.5 system-ui,
      sans-serif;
  }
  h1,
  p,
  main > button {
    margin-inline: 5%;
  }
  h1 {
    font-size: clamp(1.7rem, 3vw, 2.4rem);
    line-height: 1.15;
    overflow-wrap: break-word;
  }
  .picker-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  button {
    font: inherit;
    min-height: 48px;
    max-width: 100%;
    padding: 0.6em;
  }
  output {
    overflow-wrap: anywhere;
  }
</style>
