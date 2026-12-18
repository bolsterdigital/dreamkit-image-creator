<script lang="ts">
  import { onDestroy } from 'svelte';
  import { rasterInfo } from '#lib/photo.ts';
  let { data, form } = $props();
  let selected = $state('');
  let preview = $state<HTMLCanvasElement>();
  let previewBitmap = $state.raw<ImageBitmap>();
  // svelte-ignore state_referenced_locally
  let background = $state(data.profiles[0]?.primary.background ?? '#191933');
  let fileInput: HTMLInputElement;
  let issue = $state('');
  let submitting = $state(false);
  let loading = $state(false);
  let dragging = $state(false);
  let depth = 0;
  let sequence = 0;
  onDestroy(() => {
    sequence++;
    previewBitmap?.close();
  });
  $effect(() => {
    const ctx = preview?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 200, 100);
    if (previewBitmap) {
      const scale = Math.min(200 / previewBitmap.width, 100 / previewBitmap.height);
      const width = previewBitmap.width * scale;
      const height = previewBitmap.height * scale;
      ctx.drawImage(previewBitmap, (200 - width) / 2, (100 - height) / 2, width, height);
    }
  });
  async function show(file?: File) {
    const current = ++sequence;
    selected = file?.name ?? '';
    issue = '';
    loading = false;
    previewBitmap?.close();
    previewBitmap = undefined;
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      issue = 'Het bestand mag maximaal 2 MiB zijn.';
      return;
    }
    loading = true;
    try {
      const info = rasterInfo(new Uint8Array(await file.arrayBuffer()));
      if (info.width * info.height > 4_000_000) throw new Error('Te veel pixels.');
      const bitmap = await createImageBitmap(file);
      if (current === sequence) previewBitmap = bitmap;
      else bitmap.close();
    } catch {
      if (current === sequence) issue = 'Dit logo kan niet worden gelezen.';
    } finally {
      if (current === sequence) loading = false;
    }
  }
  function isFile(event: DragEvent) {
    return event.dataTransfer?.types.includes('Files');
  }
  function drop(event: DragEvent) {
    if (!isFile(event)) return;
    event.preventDefault();
    dragging = false;
    depth = 0;
    const files = event.dataTransfer?.files;
    if (files?.length !== 1) {
      issue = 'Kies één logo.';
      return;
    }
    fileInput.files = files;
    void show(files[0]);
    fileInput.focus();
  }
</script>

<svelte:window
  ondragenter={(event) => {
    if (isFile(event)) {
      event.preventDefault();
      depth++;
      dragging = true;
    }
  }}
  ondragover={(event) => {
    if (isFile(event)) event.preventDefault();
  }}
  ondragleave={(event) => {
    if (isFile(event) && --depth <= 0) {
      depth = 0;
      dragging = false;
    }
  }}
  ondrop={drop}
  onblur={() => {
    depth = 0;
    dragging = false;
  }}
/>
{#if dragging}<div class="overlay">Laat het logo hier los</div>{/if}
<h1>Logo’s</h1>
<p>Voeg een logo toe en kies het daarna bij een huisstijlprofiel.</p>
<h2>Beschikbare logo’s</h2>
{#each data.logos as logo}
  <figure>
    <img
      src="/projects/{data.project.key}/logos/{logo.id}"
      width={logo.width}
      height={logo.height}
      alt="Logo {logo.id}"
    />
    <figcaption>
      {logo.id}<br />{logo.uploaded_by_name ?? 'Beheerder'} · {new Intl.DateTimeFormat(
        'nl-NL',
      ).format(logo.uploaded_at)}<br />Gebruiksrechten: {logo.license}
    </figcaption>
  </figure>
{:else}
  <p>Nog geen logo’s toegevoegd.</p>
{/each}
<h2>Logo toevoegen</h2>
{#if form?.message}<p role="alert">{form.message}</p>{/if}
<form method="POST" enctype="multipart/form-data" onsubmit={() => (submitting = true)}>
  <div class="field">
    <label for="file">Bestand</label>
    <p>
      Statische PNG of WebP, maximaal 2 MiB en 4 megapixel. Het logo wordt maximaal 512 px groot. Je
      kunt het ook naar deze pagina slepen.
    </p>
    <input
      id="file"
      name="file"
      type="file"
      accept="image/png,image/webp"
      required
      bind:this={fileInput}
      onchange={() => show(fileInput.files?.[0])}
    />
    <p role="status">{loading ? `Logo laden… ${selected}` : selected}</p>
    {#if issue}<p role="alert">{issue}</p>{/if}
  </div>
  {#if selected}<button
      type="button"
      class="button"
      onclick={() => {
        fileInput.value = '';
        void show();
      }}
    >
      Logo verwijderen uit selectie
    </button>{/if}
  <label for="background">Achtergrond voor het voorbeeld</label>
  <select id="background" bind:value={background}>
    {#each data.profiles as profile}<option value={profile.primary.background}>
        {profile.name}
      </option>{/each}
    {#if !data.profiles.length}<option value="#191933">Standaard</option>{/if}
  </select>
  <canvas bind:this={preview} width="200" height="100" aria-label="Logovoorbeeld"></canvas>
  <div class="field">
    <label for="license">Gebruiksrechten</label><textarea
      id="license"
      name="license"
      maxlength="500"
      required
      value={form?.license ?? ''}></textarea>
  </div>
  <label>
    <input name="confirm" type="checkbox" required /> Het logo is bruikbaar op de achtergrond en we mogen
    het gebruiken in beelden die we downloaden en delen.
  </label>
  <div class="actions">
    <button class="button primary" disabled={submitting || loading || !!issue}>
      {submitting ? 'Logo toevoegen…' : 'Logo toevoegen'}
    </button><a href="/projects/{data.project.key}/huisstijl"> Terug naar de huisstijl </a>
  </div>
</form>

<style>
  figure {
    margin: 0.5rem 0;
    overflow-wrap: anywhere;
  }
  img {
    max-width: 200px;
    max-height: 100px;
    object-fit: contain;
    background: #191933;
  }
  canvas {
    display: block;
    max-width: 100%;
  }
  .button:disabled,
  .button:disabled:hover,
  .button:disabled:active {
    background: #646475;
    border-color: #646475;
    transform: none;
    cursor: default;
  }
  input[type='file'] {
    max-width: 100%;
    font-size: 1rem;
  }
  form {
    max-width: 40rem;
  }
  p {
    overflow-wrap: anywhere;
  }
  .overlay {
    position: fixed;
    inset: 1rem;
    z-index: 20;
    pointer-events: none;
    display: grid;
    place-items: center;
    border: 4px dashed #4831ba;
    background: #eeeaffed;
    border-radius: 1rem;
  }
</style>
