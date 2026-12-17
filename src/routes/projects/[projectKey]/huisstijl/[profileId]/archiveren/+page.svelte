<script lang="ts">
  import { nl } from '#lib/i18n/nl.ts';

  let { data, form } = $props();
  const t = nl.brand.archive;
  const edit = $derived(`/projects/${data.project.key}/huisstijl/${data.profileId}`);
  const allowed = $derived(data.allowed && !form?.last);
</script>

<svelte:head><title>{t.title(data.name)} · {nl.title}</title></svelte:head>
<h1>{t.title(data.name)}</h1>
{#if allowed}
  <p class="lead">{t.text}</p>
  <form method="POST" class="actions">
    <button class="button primary">{t.confirm}</button>
    <a href={edit}>{t.cancel}</a>
  </form>
{:else}
  <p class="lead" role={form?.last ? 'alert' : undefined}>{t.last}</p>
  <div class="actions"><a href={edit}>{t.cancel}</a></div>
{/if}
