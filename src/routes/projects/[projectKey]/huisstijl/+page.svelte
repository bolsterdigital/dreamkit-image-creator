<script lang="ts">
  import { nl } from '#lib/i18n/nl.ts';

  let { data, form } = $props();
  const t = nl.brand;
  const base = $derived(`/projects/${data.project.key}/huisstijl`);
  const live = $derived(data.profiles.filter((profile) => !profile.archived));
  const archived = $derived(data.profiles.filter((profile) => profile.archived));
  const nameOf = (id?: string) => data.profiles.find((profile) => profile.id === id)?.name;
  const notice = $derived.by(() => {
    if (form?.restored) return t.overview.restored(nameOf(form.restored) ?? '');
    if (data.published) return t.overview.published(data.published);
    const gone = nameOf(data.archived);
    return gone ? t.overview.archivedNotice(gone) : '';
  });

  function state({ changed, published }: (typeof data.profiles)[number]) {
    if (!published) return t.state.unpublished;
    if (changed) return t.state.changed;
    return t.state.published(published.revision, t.date(published.publishedAt));
  }
</script>

<svelte:head><title>{t.overview.title(data.name)} · {nl.title}</title></svelte:head>
<h1>{t.overview.title(data.name)}</h1>
<p class="lead">{t.overview.lead}</p>
<p class="notice" role="status">{notice}</p>

<h2>{t.overview.profiles}</h2>
<ul class="rows">
  {#each live as profile (profile.id)}
    <li>
      <a class="row" href="{base}/{profile.id}">
        <span
          class="swatch"
          aria-hidden="true"
          style:background={profile.primary.background}
          style:color={profile.primary.foreground}
        >
          Aa
        </span>
        <span class="text">
          <span class="title">{profile.name}</span>
          <span class="meta">{state(profile)}</span>
        </span>
        <span class="chevron" aria-hidden="true">›</span>
      </a>
    </li>
  {/each}
</ul>
<div class="actions">
  <a class="button primary" href="{base}/nieuw">{t.overview.add}</a>
</div>

{#if archived.length}
  <details open={!!form?.restored}>
    <summary>{t.overview.archived(archived.length)}</summary>
    <ul class="listing">
      {#each archived as profile (profile.id)}
        <li>
          <span>{profile.name}</span>
          <form method="POST" action="?/restore">
            <input type="hidden" name="profileId" value={profile.id} />
            <button class="button">{t.overview.restore}</button>
          </form>
        </li>
      {/each}
    </ul>
  </details>
{/if}

<h2>{t.overview.fonts}</h2>
<ul class="rows">
  <li>
    <a class="row" href="{base}/lettertypen">
      <span class="text">
        <span class="title">{t.overview.fonts}</span>
        <span class="meta">{t.overview.fontCount(data.fontCount)}</span>
      </span>
      <span class="chevron" aria-hidden="true">›</span>
    </a>
  </li>
</ul>

<h2>Logo’s</h2>
<ul class="rows">
  <li>
    <a class="row" href="{base}/logos">
      <span class="text"><span class="title">Logo’s</span></span><span
        class="chevron"
        aria-hidden="true"
      >
        ›
      </span>
    </a>
  </li>
</ul>
