<script lang="ts">
  import { onMount } from 'svelte';
  import { failureOf, loadFonts, type FontFailure } from '#lib/brand/load-fonts.ts';
  import type { DraftBrandProfile } from '#lib/brand/profile.ts';
  import { render, side } from '#lib/card.ts';
  import {
    altText,
    createExportKeys,
    createLink,
    fileName,
    oneLine,
    type Destination,
    type Link,
    type Outcome,
  } from '#lib/cms.ts';
  import { nl } from '#lib/i18n/nl.ts';

  let {
    projectKey,
    profiles,
    destinations,
  }: {
    projectKey: string;
    /** Only this project's published profiles, and at least one. */
    profiles: [DraftBrandProfile, ...DraftBrandProfile[]];
    destinations: Destination[];
  } = $props();
  // An open editor keeps the revisions it loaded; a new one shows after a reload.
  // svelte-ignore state_referenced_locally
  let profile = $state.raw(profiles[0]);
  let title = $state('Geef de buurt meer groen');
  let caption = $state('Plant mee op zaterdag 12 juni');
  let canvas: HTMLCanvasElement;
  /** Per profile: its fonts are in document.fonts, or why they are not. */
  let fonts = $state<Record<string, 'ready' | FontFailure>>({});
  const ready = $derived(fonts[profile.profileId] === 'ready');
  const failed = (choice: DraftBrandProfile) =>
    fonts[choice.profileId] !== undefined && fonts[choice.profileId] !== 'ready';
  const unusable = (choice: DraftBrandProfile) =>
    fonts[choice.profileId] === 'unreadable'
      ? nl.editor.unreadable(choice.name)
      : nl.editor.unavailable(choice.name);
  let drawn = $state('');
  // With one profile its problem is the editor's; with more, it stands at the choice.
  const error = $derived(profiles.length === 1 && failed(profile) ? unusable(profile) : drawn);

  let link: Link;
  let exportKey: ReturnType<typeof createExportKeys>;
  /** Only known while this window was opened by a CMS page of this project. */
  let destination = $state.raw<Destination>();
  let ownAlt = $state<string>();
  let busy = $state(false);
  let last = $state.raw<{ content: string; outcome: Outcome }>();

  const alt = $derived(ownAlt ?? altText(title, caption));
  const content = $derived(
    JSON.stringify([profile.profileId, ...[title, caption, alt].map(oneLine)]),
  );
  // An outcome is about the version that was sent, so it goes once that changes.
  const outcome = $derived(last?.content === content ? last.outcome : undefined);
  const stored = $derived(outcome?.kind === 'stored');
  const status = $derived.by(() => {
    if (error || !destination) return error;
    if (!oneLine(alt)) return nl.export.altMissing;
    if (busy) return nl.export.busy;
    if (!outcome) return '';
    if (outcome.kind === 'stored') return nl.export.stored(destination.name);
    if (outcome.kind === 'gone') return nl.export.gone;
    const { reason, message } = outcome;
    const explained = reason === 'too-large' || reason === 'rejected';
    return (explained && message?.trim()) || nl.export.refused[reason];
  });

  onMount(() => {
    if (!window.opener || !destinations.length) return;
    exportKey = createExportKeys(crypto.randomUUID());
    link = createLink(window, window.opener, projectKey, destinations);
    return link.connect((found) => (destination = found));
  });

  onMount(() => {
    // Only the families and weights these profiles name, per profile: a font that
    // does not load takes only the profiles that use it out of the choice.
    for (const choice of profiles)
      loadFonts(projectKey, Object.values(choice.typography)).then(
        () => (fonts[choice.profileId] = 'ready'),
        (cause) => (fonts[choice.profileId] = failureOf(cause)),
      );
  });

  // A chosen profile that cannot be used gives way to the first one that can.
  $effect(() => {
    if (!failed(profile)) return;
    const usable = profiles.find((choice) => fonts[choice.profileId] === 'ready');
    if (usable) profile = usable;
  });

  $effect(() => {
    if (ready) drawn = render(canvas, profile, title, caption);
  });

  function download() {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = profile.profileId + '.png';
    link.click();
  }

  /** The same bytes as the download. Chromium can hold back `toBlob` for seconds until it is idle. */
  function png() {
    const bytes = atob(canvas.toDataURL('image/png').split(',')[1]!);
    return Uint8Array.from(bytes, (byte) => byte.charCodeAt(0));
  }

  async function send() {
    // The button keeps the focus while it is busy, so it is not disabled.
    if (busy || !destination) return;
    busy = true;
    const sent = content;
    const outcome = await link.send(destination, {
      exportKey: exportKey(sent),
      file: new File([png()], fileName(title), { type: 'image/png' }),
      title: oneLine(title),
      alt: oneLine(alt),
    });
    last = { content: sent, outcome };
    busy = false;
  }
</script>

<main>
  <section>
    <h1>Maak een socialkaart</h1>
    <label>
      Titel<textarea rows="3" maxlength="240" disabled={busy} bind:value={title}></textarea>
    </label>
    <label>
      Bijtekst (optioneel)<input maxlength="100" disabled={busy} bind:value={caption} />
    </label>
    {#if profiles.length > 1}
      <fieldset>
        <legend>Huisstijl</legend>
        <div>
          {#each profiles as choice}
            <label class="choice">
              <input
                type="radio"
                name="profile"
                value={choice.profileId}
                disabled={busy || failed(choice)}
                checked={profile.profileId === choice.profileId}
                aria-describedby={failed(choice) ? 'unusable-' + choice.profileId : undefined}
                onchange={() => (profile = choice)}
              />
              {choice.name}
            </label>
          {/each}
        </div>
        {#each profiles.filter(failed) as choice (choice.profileId)}
          <p class="unusable" id="unusable-{choice.profileId}">{unusable(choice)}</p>
        {/each}
      </fieldset>
    {/if}
    {#if destination}
      <label class="alt">
        {nl.export.alt}<textarea
          rows="3"
          maxlength="500"
          disabled={busy}
          bind:value={() => alt, (value) => (ownAlt = value)}></textarea>
      </label>
      <p id="public">{nl.export.public(destination.name)}</p>
    {/if}
    <p role="status" class:calm={!error && (busy || stored)}>{status}</p>
    <div class="actions">
      {#if destination}
        <!-- One button, so the focus stays on it when the image is stored. -->
        <button
          disabled={!ready || !!error || !oneLine(alt)}
          aria-disabled={busy}
          aria-describedby={stored ? undefined : 'public'}
          onclick={stored ? () => window.close() : send}
        >
          {stored ? nl.export.close : nl.export.send}
        </button>
      {/if}
      <button class:second={destination} disabled={!ready || !!error} onclick={download}>
        Download PNG
      </button>
    </div>
  </section>
  <figure>
    <canvas
      bind:this={canvas}
      width={side}
      height={side}
      aria-label={error || title + ' ' + caption}
    ></canvas>
    <figcaption>Voorbeeld · 1080 × 1080 px</figcaption>
  </figure>
</main>

<style>
  main {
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
  div {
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
  .actions {
    margin-top: 0;
  }
  button {
    background: #4831ba;
    border: none;
    color: white;
    padding-inline: 1.5rem;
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
    main {
      grid-template-columns: minmax(0, 1fr);
      max-width: 34rem;
      gap: 2rem;
    }
  }
</style>
