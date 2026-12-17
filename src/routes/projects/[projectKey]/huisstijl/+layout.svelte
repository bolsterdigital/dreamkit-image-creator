<script lang="ts">
  // Shared look of the brand pages: fields, buttons, block links and action groups.
  import { onMount } from 'svelte';

  let { children } = $props();
  // Set once the page is hydrated. The forms work without it; the browser tests
  // wait for it, so hydration cannot reset a field they just filled in.
  let ready = $state(false);
  onMount(() => (ready = true));
</script>

<main class="admin" data-ready={ready || undefined}>{@render children()}</main>

<style>
  .admin {
    max-width: 72rem;
    width: 90%;
    margin: 1.5rem auto 5vw;
  }
  .admin :global(h1) {
    overflow-wrap: break-word;
    font-size: clamp(1.7rem, 3vw, 2.4rem);
    line-height: 1.15;
    letter-spacing: -0.04em;
    margin: 0 0 0.75rem;
  }
  .admin :global(h2) {
    font-size: 1.25rem;
    margin: 2.5rem 0 0.75rem;
  }
  .admin :global(.lead) {
    max-width: 40rem;
    margin: 0 0 1.5rem;
    color: #3c3c4d;
  }
  .admin :global(a:not(.row, .button)) {
    color: #4831ba;
  }
  .admin :global(:focus-visible) {
    outline: 3px solid #11728d;
    outline-offset: 3px;
  }

  /* Block links: the whole row is the link, with a chevron that is always there. */
  .admin :global(.rows) {
    display: grid;
    gap: 0.6rem;
    max-width: 40rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .admin :global(.row) {
    display: flex;
    align-items: center;
    gap: 1rem;
    box-sizing: border-box;
    min-height: 48px;
    padding: 0.85rem 1rem;
    border: 1px solid #858594;
    border-radius: 0.6rem;
    background: white;
    color: inherit;
    text-decoration: none;
  }
  .admin :global(.row .text) {
    display: grid;
    flex: 1 1 auto;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .admin :global(.row .title) {
    font-weight: 700;
  }
  .admin :global(.meta) {
    color: #555567;
    font-size: 0.9375rem;
  }
  .admin :global(.chevron) {
    flex: none;
    color: #4831ba;
    font-size: 1.6rem;
    line-height: 1;
  }
  .admin :global(.swatch) {
    flex: none;
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 0.4rem;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15);
    font-weight: 700;
  }

  /* Buttons, and links that look like one. A label stays on one line while it fits;
     with very large text it wraps between words inside its own button, never in a word. */
  .admin :global(.button) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-height: 48px;
    padding: 0.6rem 1.5rem;
    border: 1px solid #858594;
    border-radius: 0.6rem;
    background: white;
    color: #191933;
    font: inherit;
    font-weight: 700;
    text-align: center;
    text-decoration: none;
    cursor: pointer;
  }
  .admin :global(.button.primary) {
    border-color: #4831ba;
    background: #4831ba;
    color: white;
  }
  @media (hover: hover) {
    .admin :global(.row:hover),
    .admin :global(.button:not(.primary):hover) {
      border-color: #4831ba;
      box-shadow: inset 0 0 0 1px #4831ba;
    }
    .admin :global(.button.primary:hover) {
      background: #33218e;
    }
  }
  .admin :global(.button:active),
  .admin :global(.row:active) {
    transform: translateY(2px);
  }

  /* An action group is a row that wraps; each action stays whole. */
  .admin :global(.actions) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1rem;
    margin: 1.5rem 0 0;
  }
  .admin :global(.actions > .button) {
    flex: 0 1 auto;
  }
  .admin :global(.actions > a:not(.button)) {
    display: inline-flex;
    align-items: center;
    min-height: 48px;
  }

  /* Fields. */
  .admin :global(label),
  .admin :global(legend) {
    font-weight: 700;
  }
  .admin :global(.field) {
    display: grid;
    gap: 0.35rem;
    margin: 0 0 1.25rem;
  }
  .admin :global(.hint) {
    color: #555567;
    font-size: 0.9375rem;
    font-weight: 400;
  }
  .admin :global(input:not([type='checkbox'], [type='color'], [type='hidden'])),
  .admin :global(select),
  .admin :global(textarea) {
    box-sizing: border-box;
    width: 100%;
    min-height: 48px;
    padding: 0.7rem 0.75rem;
    border: 1px solid #858594;
    border-radius: 0.6rem;
    background: white;
    color: inherit;
    font: inherit;
  }
  .admin :global(fieldset) {
    min-width: 0;
    margin: 0 0 1.25rem;
    padding: 1rem 1.25rem 0.25rem;
    border: 1px solid #c9c8d2;
    border-radius: 0.8rem;
  }
  .admin :global(legend) {
    padding: 0 0.4rem;
  }
  .admin :global(.check) {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 48px;
    margin: 0 0 1rem;
    cursor: pointer;
  }
  .admin :global(.check input) {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: #4831ba;
  }
  .admin :global(.problem) {
    margin: 0;
    color: #a12520;
    font-weight: 700;
  }
  .admin :global([aria-invalid='true']) {
    border-color: #a12520 !important;
    box-shadow: inset 0 0 0 1px #a12520;
  }

  /* Messages. */
  .admin :global(.summary) {
    max-width: 40rem;
    margin: 0 0 1.5rem;
    padding: 1rem 1.25rem;
    border: 2px solid #a12520;
    border-radius: 0.6rem;
    background: white;
  }
  .admin :global(.summary h2) {
    margin: 0 0 0.5rem;
    font-size: 1.125rem;
  }
  .admin :global(.summary ul) {
    margin: 0;
    padding-left: 1.25rem;
  }
  .admin :global(.summary a) {
    color: #a12520;
  }
  /* Names come from the form and may be one long word. */
  .admin :global(.notice),
  .admin :global(.lead),
  .admin :global(.row),
  .admin :global(.listing > li),
  .admin :global(.summary li) {
    overflow-wrap: break-word;
  }
  .admin :global(.notice) {
    max-width: 40rem;
    margin: 0 0 1.5rem;
    padding: 0.85rem 1.25rem;
    border-left: 4px solid #1e7a46;
    background: #eef8f1;
  }
  .admin :global(.notice:empty) {
    display: none;
  }

  /* Disclosures. */
  .admin :global(details) {
    max-width: 40rem;
    margin: 2rem 0 0;
  }
  /* Flex drops the built-in marker, so the summary draws its own: a disclosure
     is recognisable at rest, and turns when open. */
  .admin :global(summary) {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 48px;
    font-weight: 700;
    cursor: pointer;
    list-style: none;
  }
  .admin :global(summary::-webkit-details-marker) {
    display: none;
  }
  .admin :global(summary::before) {
    content: '▸';
    color: #4831ba;
    transition: transform 120ms ease-out;
  }
  .admin :global(details[open] > summary::before) {
    transform: rotate(90deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .admin :global(summary::before) {
      transition: none;
    }
  }
  .admin :global(.listing) {
    display: grid;
    gap: 0.6rem;
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
  }
  .admin :global(.listing > li) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding: 0.6rem 0;
    border-bottom: 1px solid #dedde3;
  }
  .admin :global(.listing form) {
    margin: 0;
  }
</style>
