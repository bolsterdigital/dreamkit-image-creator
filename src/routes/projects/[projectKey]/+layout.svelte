<script lang="ts">
  import { page } from '$app/state';
  import { nl } from '#lib/i18n/nl.ts';

  let { data, children } = $props();
  const base = $derived('/projects/' + data.project.key);
  const brand = $derived(base + '/huisstijl');
  const path = $derived(page.url.pathname);
  // `page` on the address itself, `true` on a page further inside the brand section.
  const current = (href: string, active: boolean) =>
    path === href ? 'page' : active ? 'true' : undefined;
</script>

<div class="bar">
  <p class="project">{data.project.name}</p>
  {#if data.project.brandAdmin}
    <nav aria-label={nl.brand.nav.label}>
      <ul>
        <li><a href={base} aria-current={current(base, false)}>{nl.brand.nav.make}</a></li>
        <li>
          <a href={brand} aria-current={current(brand, path.startsWith(brand + '/'))}>
            {nl.brand.nav.brand}
          </a>
        </li>
      </ul>
    </nav>
  {/if}
</div>
{@render children()}

<style>
  .bar {
    max-width: 72rem;
    width: 90%;
    margin: clamp(1.5rem, 4vw, 3rem) auto 0;
  }
  .project {
    margin: 0;
    color: #555567;
    font-weight: 700;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0 0.25rem;
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
    border-bottom: 1px solid #c9c8d2;
  }
  a {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    min-height: 48px;
    padding: 0.5rem 1rem;
    margin-bottom: -1px;
    border-bottom: 4px solid transparent;
    border-radius: 0.5rem 0.5rem 0 0;
    color: #33218e;
    font-weight: 700;
    text-decoration: none;
    white-space: nowrap;
  }
  a[aria-current] {
    border-bottom-color: #4831ba;
    color: #191933;
  }
  @media (hover: hover) {
    a:hover {
      background: #eeeaff;
    }
  }
  a:active {
    transform: translateY(1px);
  }
  a:focus-visible {
    outline: 3px solid #11728d;
    outline-offset: -3px;
  }
</style>
