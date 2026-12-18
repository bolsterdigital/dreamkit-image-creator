<script lang="ts">
  import { loadLogo } from './logo.ts';
  import { render, side } from '../card.ts';
  import { nl } from '../i18n/nl.ts';
  import { FontsFailed, loadFonts, type FontFailure } from './load-fonts.ts';
  import type { DraftBrandProfile } from './profile.ts';

  let {
    projectKey,
    profile,
    title,
    caption,
    label,
    onfonts,
  }: {
    projectKey: string;
    /** Undefined while the form holds a value the profile cannot have. */
    profile: DraftBrandProfile | undefined;
    title: string;
    caption: string;
    label: string;
    /** After every load: the roles whose font did not load, empty once all did. */
    onfonts?: (failures: { role: 'heading' | 'body' | 'logo'; kind: FontFailure }[]) => void;
  } = $props();
  let canvas: HTMLCanvasElement;
  let logoCanvas = $state<HTMLCanvasElement>();
  let problem = $state('');

  $effect(() => {
    if (!profile) return;
    const shown = profile;
    const [heading, body] = [shown.typography.heading, shown.typography.body];
    const [text, small] = [title, caption];
    let current = true;
    loadFonts(projectKey, [heading, body])
      .then(async ([headingFamily, bodyFamily]) => {
        if (!current) return;
        problem = render(canvas, shown, text, small, undefined, {
          heading: headingFamily!,
          body: bodyFamily!,
        });
        if (shown.logo) {
          try {
            const logo = await loadLogo(projectKey, shown.logo);
            if (current) {
              const ctx = logoCanvas?.getContext('2d');
              if (ctx) {
                ctx.fillStyle = shown.colors.primary.background;
                ctx.fillRect(0, 0, 240, 140);
                const scale = Math.min(200 / logo.width, 100 / logo.height);
                ctx.drawImage(
                  logo,
                  (240 - logo.width * scale) / 2,
                  (140 - logo.height * scale) / 2,
                  logo.width * scale,
                  logo.height * scale,
                );
              }
            }
            logo.close();
          } catch {
            if (current) {
              problem = 'Het logo kan niet worden gelezen.';
              onfonts?.([{ role: 'logo', kind: 'unreadable' }]);
            }
            return;
          }
        }
        if (current) onfonts?.([]);
      })
      .catch((cause) => {
        if (!current) return;
        const failures =
          cause instanceof FontsFailed
            ? cause.failures
            : [{ font: heading, kind: 'unavailable' as const }];
        const unreadable = failures.filter(({ kind }) => kind === 'unreadable');
        const names = new Set(unreadable.map(({ font }) => `${font.family} ${font.weight}`));
        problem = names.size
          ? nl.brand.edit.fontUnreadable([...names].join(' en '))
          : nl.brand.edit.fontsFailed;
        onfonts?.(
          failures.map(({ font, kind }) => ({ role: font === heading ? 'heading' : 'body', kind })),
        );
      });
    return () => (current = false);
  });
</script>

<div class="preview-card">
  <figure>
    <canvas
      bind:this={canvas}
      width={side}
      height={side}
      aria-label={problem || title + ' ' + caption}
    ></canvas>
    <figcaption>{label}</figcaption>
  </figure>
  {#if profile?.logo}
    <figure class="logo-preview">
      <canvas bind:this={logoCanvas} width="240" height="140" aria-label="Logo op hoofdkleur"
      ></canvas>
      <figcaption>Logo op hoofdkleur (Foto met tekst)</figcaption>
    </figure>
  {/if}
  {#if problem}<p class="problem">{problem}</p>{/if}
</div>

<style>
  .preview-card {
    min-width: 0;
  }
  figure {
    margin: 0;
    min-width: 0;
  }
  canvas {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 0.4rem;
    box-shadow: 0 0 0 1px #dedde3;
  }
  figcaption {
    margin-top: 0.65rem;
    color: #555567;
    font-size: 0.875rem;
  }
  .logo-preview {
    max-width: 15rem;
    margin-top: 1rem;
  }
  .problem {
    color: #a12520;
  }
</style>
