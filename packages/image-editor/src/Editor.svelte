<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { failureOf, loadFonts, type FontFailure, type FontFamilies } from './brand/load-fonts.ts';
  import type { DraftBrandProfile } from './brand/profile.ts';
  import { centered, decodePhoto, dimensions, geometry, type Format, type Crop } from './photo.ts';
  import { contrast as contrastRatio } from './brand/contrast.ts';
  import { loadLogo } from './brand/logo.ts';
  import { render, side } from './card.ts';
  import { altText, oneLine } from './text.ts';
  import type { EditorProps, SaveResult } from './types.ts';

  let {
    profiles,
    resolveFont,
    resolveLogo,
    messages,
    sourcePhoto,
    photoPicker,
    saveAction,
    onReady,
    onDownload,
    actions,
    showHeading = true,
    initialTitle,
    initialCaption,
  }: Omit<EditorProps, 'contextKey'> = $props();
  const id = $props.id();
  // svelte-ignore state_referenced_locally
  const snapshot = profiles;
  // An open editor keeps the revisions it loaded; a new one shows after a reload.
  // svelte-ignore state_referenced_locally
  let profile = $state.raw(snapshot[0]);
  // svelte-ignore state_referenced_locally
  let title = $state(initialTitle ?? messages.sampleTitle);
  // svelte-ignore state_referenced_locally
  let caption = $state(initialCaption ?? messages.sampleCaption);
  let canvas: HTMLCanvasElement;
  /** Per profile: its fonts are in document.fonts, or why they are not. */
  let fonts = $state<Record<string, FontFamilies | FontFailure>>({});
  const families = $derived(fonts[profile.profileId]);
  const ready = $derived(typeof families === 'object');
  const failed = (choice: DraftBrandProfile) => typeof fonts[choice.profileId] === 'string';
  const unusable = (choice: DraftBrandProfile) =>
    fonts[choice.profileId] === 'unreadable'
      ? messages.unreadable(choice.name)
      : messages.unavailable(choice.name);
  // svelte-ignore state_referenced_locally
  let layout = $state<'color' | 'photo'>(sourcePhoto ? 'photo' : 'color');
  let format = $state<Format>('vierkant');
  let photo = $state.raw<{ bitmap: ImageBitmap; name: string; id: number }>();
  let crops = $state<Record<Format, Crop>>({ vierkant: centered(), staand: centered() });
  let photoError = $state('');
  let loading = $state(false);
  let generation = 0;
  let dragging = $state(false);
  let dragDepth = 0;
  let picker = $state<HTMLInputElement>();
  let logos = $state.raw<Record<string, ImageBitmap | 'failed'>>({});
  const logo = $derived(logos[profile.profileId]);
  const crop = $derived(crops[format]);
  const size = $derived(dimensions(layout === 'photo' ? format : 'vierkant'));
  const cropGeometry = $derived(
    photo ? geometry(photo.bitmap.width, photo.bitmap.height, format, crop) : undefined,
  );
  const contrast = $derived(
    messages.contrast(
      contrastRatio(profile.colors.primary.background, profile.colors.primary.foreground),
    ),
  );
  let drawn = $state('');
  let renderedContent = $state('');
  const photoProblem = $derived(
    layout === 'photo'
      ? loading
        ? messages.loading
        : !photo
          ? messages.choosePhoto
          : profile.logo && !(logo instanceof ImageBitmap)
            ? logo === 'failed'
              ? messages.logoFailed
              : messages.logoLoading
            : ''
      : '',
  );
  async function select(files: FileList | File[]) {
    if (!active || busy) return;
    const current = ++generation;
    loading = false;
    photoError = '';
    if (files.length !== 1) {
      photoError = messages.chooseOne;
      return;
    }
    loading = true;
    try {
      const file = files[0]!;
      const bitmap = await decodePhoto(file, messages);
      if (!active || current !== generation) {
        bitmap.close();
        return;
      }
      photo?.bitmap.close();
      photo = { bitmap, name: file.name, id: current };
      crops = { vierkant: centered(), staand: centered() };
    } catch (cause) {
      if (current === generation)
        photoError =
          cause instanceof Error && cause.name === 'Error' ? cause.message : messages.photoFailed;
    } finally {
      if (current === generation) loading = false;
    }
  }
  function remove() {
    generation++;
    photo?.bitmap.close();
    photo = undefined;
    loading = false;
    photoError = '';
  }
  function fileDrag(event: DragEvent) {
    return !photoPicker && event.dataTransfer?.types.includes('Files');
  }
  function enter(event: DragEvent) {
    if (!fileDrag(event)) return;
    event.preventDefault();
    if (layout === 'photo' && !busy) {
      dragDepth++;
      dragging = true;
    }
  }
  function leave(event: DragEvent) {
    if (!fileDrag(event)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) dragging = false;
  }
  function resetDrag() {
    dragDepth = 0;
    dragging = false;
  }
  function drop(event: DragEvent) {
    if (!fileDrag(event)) return;
    event.preventDefault();
    resetDrag();
    if (layout === 'photo' && !busy && event.dataTransfer) {
      void select(event.dataTransfer.files);
      picker?.focus();
    }
  }
  // With one profile its problem is the editor's; with more, it stands at the choice.
  const error = $derived(
    snapshot.length === 1 && failed(profile) ? unusable(profile) : photoProblem || drawn,
  );

  let ownAlt = $state<string>();
  let busy = $state(false);
  let last = $state.raw<{ content: string; outcome: SaveResult }>();
  let active = true;

  const alt = $derived(ownAlt ?? altText(title, caption));
  const content = $derived(
    JSON.stringify([
      profile.profileId,
      profile.revision,
      layout,
      ...(layout === 'photo' ? [format, photo?.id, crop, profile.logo] : []),
      ...[title, caption, alt].map(oneLine),
    ]),
  );
  // An outcome is about the version that was sent, so it goes once that changes.
  const outcome = $derived(last?.content === content ? last.outcome : undefined);
  const exportable = $derived(ready && !error && renderedContent === content);
  let firstRenderReported = false;
  $effect(() => {
    if (exportable && onReady && !firstRenderReported) {
      firstRenderReported = true;
      untrack(onReady);
    }
  });
  const stored = $derived(!!outcome?.complete);
  const status = $derived.by(() => {
    if (error || !saveAction) return error;
    if (!oneLine(alt)) return messages.altMissing;
    if (busy) return saveAction.busyLabel;
    return outcome?.message ?? '';
  });

  $effect(() => {
    if (sourcePhoto) untrack(() => void select([sourcePhoto!]));
  });

  onMount(() => {
    // Only the families and weights these profiles name, per profile: a font that
    // does not load takes only the profiles that use it out of the choice.
    active = true;
    for (const choice of snapshot) {
      if (choice.logo)
        loadLogo(resolveLogo, choice.logo).then(
          (bitmap) => {
            if (active) logos = { ...logos, [choice.profileId]: bitmap };
            else bitmap.close();
          },
          () => {
            if (active) logos = { ...logos, [choice.profileId]: 'failed' };
          },
        );
      loadFonts(resolveFont, [choice.typography.heading, choice.typography.body]).then(
        ([heading, body]) => {
          if (active) fonts[choice.profileId] = { heading: heading!, body: body! };
        },
        (cause) => {
          if (active) fonts[choice.profileId] = failureOf(cause);
        },
      );
    }
    return () => {
      active = false;
      generation++;
      photo?.bitmap.close();
      Object.values(logos).forEach((value) => {
        if (value !== 'failed') value.close();
      });
    };
  });

  // A chosen profile that cannot be used gives way to the first one that can.
  $effect(() => {
    if (!failed(profile)) return;
    const usable = snapshot.find((choice) => typeof fonts[choice.profileId] === 'object');
    if (usable) profile = usable;
  });

  $effect(() => {
    const current = content;
    if (typeof families === 'object' && !photoProblem) {
      drawn = render(
        canvas,
        profile,
        title,
        caption,
        layout === 'photo' && photo
          ? {
              format,
              image: photo.bitmap,
              crop,
              logo: logo instanceof ImageBitmap ? logo : undefined,
            }
          : undefined,
        families,
        messages,
      );
      renderedContent = current;
    } else {
      canvas.width = size.width;
      canvas.height = size.height;
      renderedContent = '';
    }
  });

  function download() {
    if (!exportable) return;
    const png = canvas.toDataURL('image/png');
    if (!png.startsWith('data:image/png;base64,')) return;
    const link = document.createElement('a');
    link.href = png;
    link.download = profile.profileId + '.png';
    link.click();
    onDownload?.();
  }

  /** The same bytes as the download. Chromium can hold back `toBlob` for seconds until it is idle. */
  function png() {
    const bytes = atob(canvas.toDataURL('image/png').split(',')[1]!);
    return Uint8Array.from(bytes, (byte) => byte.charCodeAt(0));
  }

  async function send() {
    // The button keeps the focus while it is busy.
    if (busy || !saveAction || !exportable || !oneLine(alt)) return;
    busy = true;
    const sent = content;
    try {
      const outcome = await saveAction.save({
        bytes: png(),
        title: oneLine(title),
        alt: oneLine(alt),
        content: sent,
        format: layout === 'photo' ? format : 'vierkant',
      });
      if (active) last = { content: sent, outcome };
    } catch {
      if (active) last = { content: sent, outcome: { message: messages.saveFailed } };
    } finally {
      if (active) busy = false;
    }
  }
</script>

<svelte:window
  ondragenter={enter}
  ondragleave={leave}
  ondragover={(event) => {
    if (fileDrag(event)) event.preventDefault();
  }}
  ondrop={drop}
  ondragend={resetDrag}
  onblur={resetDrag}
/>
{#if dragging}<div class="drop-overlay" aria-hidden="true">{messages.drop}</div>{/if}
<div class="editor">
  <section>
    {#if showHeading}<h1>{messages.heading}</h1>{/if}
    <noscript><p>{messages.noScript}</p></noscript>
    <label>
      {messages.title}<textarea rows="3" maxlength="240" disabled={busy} bind:value={title}
      ></textarea>
    </label>
    <label>
      {messages.caption}<input maxlength="100" disabled={busy} bind:value={caption} />
    </label>
    <fieldset>
      <legend>{messages.layout}</legend>
      <div>
        <label class="choice">
          <input
            type="radio"
            name={id + '-layout'}
            value="color"
            bind:group={layout}
            disabled={busy}
          />{messages.color}
        </label>
        <label class="choice">
          <input
            type="radio"
            name={id + '-layout'}
            value="photo"
            bind:group={layout}
            disabled={busy}
          />{messages.photo}
        </label>
      </div>
    </fieldset>
    {#if layout === 'photo'}
      <fieldset>
        <legend>{messages.format}</legend>
        <div>
          <label class="choice">
            <input
              type="radio"
              name={id + '-format'}
              value="vierkant"
              bind:group={format}
              disabled={busy}
            />{messages.square}
          </label>
          <label class="choice">
            <input
              type="radio"
              name={id + '-format'}
              value="staand"
              bind:group={format}
              disabled={busy}
            />{messages.portrait}
          </label>
        </div>
      </fieldset>
      {#if photoPicker}
        {@render photoPicker({
          select: (file) => select([file]),
          remove,
          busy,
          loading,
          name: photo?.name,
        })}
      {:else}
        <label for={id + '-photo'}>{messages.choose}</label>
        <p>
          {messages.hint}
        </p>
        <input
          id={id + '-photo'}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          bind:this={picker}
          disabled={busy}
          onchange={() => {
            if (picker?.files?.length) void select(picker?.files);
            if (picker) picker.value = '';
          }}
        />
      {/if}
      <!-- A host's picker shows the photo itself; loading and a missing photo are in the status below. -->
      {#if !photoPicker}
        <p role="status" class="filename calm">
          {loading ? messages.loading : (photo?.name ?? messages.noPhoto)}
        </p>
      {/if}
      {#if photoError}<p role="alert">{photoError}</p>{/if}
      {#if (photo || loading) && !photoPicker}
        <div class="actions">
          <button type="button" disabled={busy} onclick={() => picker?.click()}>
            {messages.replace}
          </button>
          <button type="button" disabled={busy} onclick={remove}>{messages.remove}</button>
        </div>
      {/if}
      {#if photo}
        <fieldset>
          <legend>{messages.crop}</legend>
          <label>
            {messages.horizontal}<input
              type="range"
              min="0"
              max="1"
              step="0.01"
              bind:value={crops[format].x}
              disabled={busy || (cropGeometry?.sw ?? 0) >= photo.bitmap.width - 0.01}
            />
          </label>
          <label>
            {messages.vertical}<input
              type="range"
              min="0"
              max="1"
              step="0.01"
              bind:value={crops[format].y}
              disabled={busy || (cropGeometry?.sh ?? 0) >= photo.bitmap.height - 0.01}
            />
          </label>
          <label>
            {messages.zoom}<input
              type="range"
              min="1"
              max="3"
              step="0.01"
              bind:value={crops[format].zoom}
              disabled={busy}
            />
          </label>
          <button type="button" disabled={busy} onclick={() => (crops[format] = centered())}>
            {messages.reset}
          </button>
        </fieldset>
        {#if cropGeometry && cropGeometry.scale > 1}<p role="status">
            {messages.upscale(size.width, size.height)}
          </p>{/if}
      {/if}
      <p>{contrast}</p>
    {/if}
    {#if snapshot.length > 1}
      <fieldset>
        <legend>{messages.brand}</legend>
        <div>
          {#each snapshot as choice}
            <label class="choice">
              <input
                type="radio"
                name={id + '-profile'}
                value={choice.profileId}
                disabled={busy || failed(choice)}
                checked={profile.profileId === choice.profileId}
                aria-describedby={failed(choice) ? id + '-unusable-' + choice.profileId : undefined}
                onchange={() => (profile = choice)}
              />
              {choice.name}
            </label>
          {/each}
        </div>
        {#each snapshot.filter(failed) as choice (choice.profileId)}
          <p class="unusable" id={id + '-unusable-' + choice.profileId}>{unusable(choice)}</p>
        {/each}
      </fieldset>
    {/if}
    {#if saveAction || layout === 'photo'}
      <label class="alt" for={id + '-alt'}>{messages.alt}</label>
      {#if layout === 'photo'}<p class="hint" id={id + '-alt-hint'}>{messages.altHint}</p>{/if}
      <textarea
        id={id + '-alt'}
        rows="3"
        maxlength="500"
        disabled={busy}
        aria-describedby={layout === 'photo' ? id + '-alt-hint' : undefined}
        bind:value={() => alt, (value) => (ownAlt = value)}></textarea>
      {#if saveAction?.hint}<p id={id + '-public'}>{saveAction.hint}</p>{/if}
    {/if}
    <p role="status" class:calm={!error && (busy || stored)}>{status}</p>
    {#if actions}
      {@render actions({
        download: { label: messages.download, disabled: !exportable, run: download },
        save: saveAction
          ? {
              label: outcome?.complete?.label ?? saveAction.label,
              disabled: !exportable || !oneLine(alt),
              busy,
              descriptionId: stored || !saveAction.hint ? undefined : id + '-public',
              run: outcome?.complete?.action ?? send,
            }
          : undefined,
      })}
    {:else}
      <div class="actions">
        {#if saveAction}
          <!-- One button, so the focus stays on it when the image is stored. -->
          <button
            type="button"
            disabled={!exportable || !oneLine(alt)}
            aria-disabled={busy}
            aria-describedby={stored || !saveAction.hint ? undefined : id + '-public'}
            onclick={outcome?.complete?.action ?? send}
          >
            {outcome?.complete?.label ?? saveAction.label}
          </button>
        {/if}
        <button type="button" class:second={!!saveAction} disabled={!exportable} onclick={download}>
          {messages.download}
        </button>
      </div>
    {/if}
  </section>
  <figure>
    <canvas
      bind:this={canvas}
      width={side}
      height={side}
      aria-label={error || title + ' ' + caption}
    ></canvas>
    <figcaption>{messages.preview} · {size.width} × {size.height} px</figcaption>
  </figure>
</div>

<style>
  .editor {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
    gap: 5vw;
    max-width: 72rem;
    width: 90%;
    margin: 1.5rem auto 5vw;
  }
  h1 {
    font-size: clamp(1.7rem, 3vw, 2.4rem);
    line-height: 1.15;
    letter-spacing: -0.04em;
    margin: 0 0 2rem;
  }
  label,
  legend {
    display: block;
    font-weight: 700;
    padding: 0;
  }
  textarea,
  input:not([type='radio']),
  button,
  .choice {
    box-sizing: border-box;
    max-width: 100%;
    min-width: 0;
    border: 1px solid #858594;
    background: white;
    color: inherit;
    border-radius: 0.6rem;
    padding: 0.75rem;
    font: inherit;
    min-height: 48px;
  }
  textarea,
  input:not([type='radio']) {
    display: block;
    margin: 0.4rem 0 1.4rem;
    width: 100%;
    font-weight: 400;
    resize: vertical;
  }
  fieldset,
  figure {
    min-width: 0;
    border: 0;
    padding: 0;
    margin: 0;
  }
  fieldset > div,
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-top: 0.4rem;
  }
  .choice {
    flex: 1 1 max-content;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
  }
  input[type='radio'] {
    flex: none;
    margin: 0;
    accent-color: #4831ba;
    width: 18px;
    height: 18px;
  }
  .choice:has(:checked) {
    background: #eeeaff;
    border-color: #4831ba;
  }
  textarea:disabled,
  input:disabled,
  .choice:has(:disabled) {
    background: #efeef2;
    cursor: default;
  }
  .alt {
    margin-top: 1.4rem;
  }
  .hint {
    margin: 0.2rem 0 0;
  }
  .actions {
    margin-top: 0;
  }
  button {
    background: #4831ba;
    border: none;
    color: white;
    padding-inline: clamp(0.5rem, 3vw, 1.5rem);
    cursor: pointer;
    font-weight: 700;
  }
  /* Two buttons share a row, or each take a row of their own. */
  button:not(:only-child) {
    flex: 1 1 auto;
  }
  button:disabled,
  button[aria-disabled='true'] {
    background: #646475;
    cursor: default;
  }
  .second:enabled {
    border: 1px solid #858594;
    background: white;
    color: inherit;
  }
  @media (hover: hover) {
    button:enabled:not(.second, [aria-disabled='true']):hover {
      background: #33218e;
    }
    .second:enabled:hover {
      border-color: #4831ba;
      box-shadow: inset 0 0 0 1px #4831ba;
    }
    .choice:not(:has(:disabled)):hover {
      border-color: #4831ba;
      box-shadow: inset 0 0 0 1px #4831ba;
    }
  }
  button:enabled:not([aria-disabled='true']):active,
  .choice:not(:has(:disabled)):active {
    transform: translateY(2px);
  }
  :focus-visible,
  .choice:has(:focus-visible) {
    outline: 3px solid #11728d;
    outline-offset: 3px;
  }
  .unusable {
    color: #a12520;
    margin: 0.75rem 0 0;
  }
  [role='status'] {
    color: #a12520;
    margin: 1.5rem 0 0.75rem;
  }
  [role='status'].calm {
    color: inherit;
  }
  fieldset {
    margin-bottom: 1.4rem;
  }
  input[type='file'] {
    font-size: 1rem;
  }
  .filename {
    overflow-wrap: anywhere;
  }
  .drop-overlay {
    position: fixed;
    inset: 1rem;
    z-index: 20;
    pointer-events: none;
    display: grid;
    place-items: center;
    border: 4px dashed #4831ba;
    background: #eeeaffed;
    border-radius: 1rem;
    font-size: 1.5rem;
  }
  canvas {
    width: 100%;
    height: auto;
    display: block;
  }
  figcaption {
    margin-top: 0.65rem;
    color: #555567;
    font-size: 0.875rem;
  }
  @media (max-width: 54rem) {
    .editor {
      grid-template-columns: minmax(0, 1fr);
      max-width: 34rem;
      gap: 2rem;
    }
  }
</style>
