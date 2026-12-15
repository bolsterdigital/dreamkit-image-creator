<script lang="ts">
  import '@fontsource/raleway/latin-700.css';
  import { onMount, untrack } from 'svelte';
  import { render, side } from '#lib/card.ts';
  import { nl } from '#lib/i18n/nl.ts';

  let { data } = $props();
  // The server sends only this project's profiles, and always at least one.
  const { name, profiles } = untrack(() => data);
  let profile = $state.raw(profiles[0]);
  let title = $state('Geef de buurt meer groen');
  let caption = $state('Plant mee op zaterdag 12 juni');
  let canvas: HTMLCanvasElement;
  let ready = $state(false);
  let error = $state('');

  onMount(() => {
    const fonts = profiles.flatMap((p) => Object.values(p.typography));
    Promise.all(fonts.map((f) => document.fonts.load(`${f.weight} 48px "${f.family}"`)))
      .then(() => {
        ready = true;
      })
      .catch(() => {
        error = 'De lettertypen laden niet. Vernieuw de pagina.';
      });
  });

  $effect(() => {
    if (ready) error = render(canvas, profile, title, caption);
  });

  function download() {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = profile.profileId + '.png';
    link.click();
  }
</script>

<svelte:head><title>{name} · {nl.title}</title></svelte:head>
<main>
  <section>
    <p class="project">{name}</p>
    <h1>Maak een socialkaart</h1>
    <label>Titel<textarea rows="3" maxlength="240" bind:value={title}></textarea></label>
    <label>Bijtekst (optioneel)<input maxlength="100" bind:value={caption} /></label>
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
                checked={profile.profileId === choice.profileId}
                onchange={() => (profile = choice)}
              />
              {choice.name}
            </label>
          {/each}
        </div>
      </fieldset>
    {/if}
    <p role="status">{error}</p>
    <button disabled={!ready || !!error} onclick={download}>Download PNG</button>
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
    margin: 5vw auto;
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
    flex: 1 0 max-content;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
  }
  input[type='radio'] {
    margin: 0;
    accent-color: #4831ba;
    width: 18px;
    height: 18px;
  }
  .choice:has(:checked) {
    background: #eeeaff;
    border-color: #4831ba;
  }
  button {
    background: #4831ba;
    border: none;
    color: white;
    padding-inline: 1.5rem;
    cursor: pointer;
    font-weight: 700;
  }
  button:disabled {
    background: #646475;
    cursor: default;
  }
  @media (hover: hover) {
    button:enabled:hover {
      background: #33218e;
    }
    .choice:hover {
      border-color: #4831ba;
      box-shadow: inset 0 0 0 1px #4831ba;
    }
  }
  button:enabled:active,
  .choice:active {
    transform: translateY(2px);
  }
  :focus-visible,
  .choice:has(:focus-visible) {
    outline: 3px solid #11728d;
    outline-offset: 3px;
  }
  .project {
    margin: 0 0 0.35rem;
    color: #555567;
    font-weight: 700;
  }
  [role='status'] {
    color: #a12520;
    margin: 1.5rem 0 0.75rem;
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
