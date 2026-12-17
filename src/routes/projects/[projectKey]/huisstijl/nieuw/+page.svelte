<script lang="ts">
  import { nl } from '#lib/i18n/nl.ts';

  let { data, form } = $props();
  const t = nl.brand;
</script>

<svelte:head><title>{t.create.title} · {nl.title}</title></svelte:head>
<h1>{t.create.title}</h1>
<p class="lead">{t.create.lead}</p>
<form method="POST" class="narrow" novalidate>
  <div class="field">
    <label for="naam">{t.fieldGroups.name}</label>
    {#if form?.problem}<p class="problem" id="naam-problem">{form.problem}</p>{/if}
    <input
      id="naam"
      name="name"
      maxlength="120"
      value={form?.name ?? ''}
      aria-invalid={form?.problem ? 'true' : undefined}
      aria-describedby={form?.problem ? 'naam-problem' : undefined}
    />
  </div>
  <div class="actions">
    <button class="button primary">{t.create.submit}</button>
    <a href="/projects/{data.project.key}/huisstijl">{t.create.back}</a>
  </div>
</form>

<style>
  .narrow {
    max-width: 30rem;
  }
</style>
