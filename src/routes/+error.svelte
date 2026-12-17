<script lang="ts">
  import { page } from '$app/state';
  import Notice from '#lib/Notice.svelte';
  import { nl } from '#lib/i18n/nl.ts';

  const brand = $derived(page.status === 403 && page.error?.reason === 'brand');
  const message = $derived(
    brand
      ? nl.brand.forbidden
      : page.error?.reason === 'form'
        ? nl.malformed
        : (nl.errors[page.status] ?? nl.failed),
  );
</script>

<Notice title={message.title}>
  <p>{message.text}</p>
  {#if brand && page.params.projectKey}
    <p><a href="/projects/{page.params.projectKey}">{nl.brand.forbidden.editor}</a></p>
  {:else if page.status === 403 && page.data.signedIn}<p>{nl.otherAccount}</p>{/if}
  {#if page.status === 503}
    <p><a href={page.url.pathname} data-sveltekit-reload>{nl.retry}</a></p>
  {/if}
</Notice>
