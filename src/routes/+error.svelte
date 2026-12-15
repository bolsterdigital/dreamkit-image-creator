<script lang="ts">
  import { page } from '$app/state';
  import Notice from '#lib/Notice.svelte';
  import { nl } from '#lib/i18n/nl.ts';

  const message = $derived(nl.errors[page.status] ?? nl.failed);
</script>

<Notice title={message.title}>
  <p>{message.text}</p>
  {#if page.status === 403 && page.data.signedIn}<p>{nl.otherAccount}</p>{/if}
  {#if page.status === 503}
    <p><a href={page.url.pathname} data-sveltekit-reload>{nl.retry}</a></p>
  {/if}
</Notice>

<style>
  a {
    color: #4831ba;
  }
  a:hover {
    color: #33218e;
  }
  a:focus-visible {
    outline: 3px solid #11728d;
    outline-offset: 3px;
  }
</style>
