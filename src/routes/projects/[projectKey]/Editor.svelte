<script lang="ts">
  import { onMount } from 'svelte';
  import {
    Editor,
    nl as editorMessages,
    type DraftBrandProfile,
    type ExportImage,
    type SaveAction,
  } from 'dreamkit-image-editor';
  import { resolveFont } from '#lib/brand/load-fonts.ts';
  import { resolveLogo } from '#lib/brand/logo.ts';
  import { createExportKeys, createLink, fileName, type Destination, type Link } from '#lib/cms.ts';
  import { nl } from '#lib/i18n/nl.ts';
  import { track } from '#lib/analytics.ts';

  let {
    projectKey,
    profiles,
    destinations,
    analytics,
  }: {
    projectKey: string;
    profiles: [DraftBrandProfile, ...DraftBrandProfile[]];
    destinations: Destination[];
    analytics: boolean;
  } = $props();
  let link: Link;
  let exportKey: ReturnType<typeof createExportKeys>;
  let destination = $state.raw<Destination>();

  onMount(() => {
    if (!window.opener || !destinations.length) return;
    exportKey = createExportKeys(crypto.randomUUID());
    link = createLink(window, window.opener, projectKey, destinations);
    return link.connect((found) => (destination = found));
  });

  async function save(target: Destination, image: ExportImage) {
    const outcome = await link.send(target, {
      exportKey: exportKey(image.content, image.format),
      file: new File([image.bytes], fileName(image.title), { type: 'image/png' }),
      title: image.title,
      alt: image.alt,
    });
    if (outcome.kind === 'stored')
      return {
        message: nl.export.stored(target.name),
        complete: { label: nl.export.close, action: () => window.close() },
      };
    if (outcome.kind === 'gone') return { message: nl.export.gone };
    const { reason, message } = outcome;
    const explained = reason === 'too-large' || reason === 'rejected';
    return { message: (explained && message?.trim()) || nl.export.refused[reason] };
  }

  const saveAction = $derived.by((): SaveAction | undefined => {
    const target = destination;
    if (!target) return;
    return {
      label: nl.export.send,
      hint: nl.export.public(target.name),
      busyLabel: nl.export.busy,
      save: (image) => save(target, image),
    };
  });
</script>

<main>
  <Editor
    contextKey={projectKey}
    {profiles}
    messages={editorMessages}
    resolveFont={(font) => resolveFont(projectKey, font)}
    resolveLogo={(logo) => resolveLogo(projectKey, logo)}
    {saveAction}
    onReady={analytics ? () => void track('pageview') : undefined}
    onDownload={analytics ? () => void track('PNG Download') : undefined}
  />
</main>
