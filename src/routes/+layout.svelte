<script lang="ts">
  // The interface font. Cards load their own fonts (load-fonts.ts).
  import '@fontsource-variable/inter/wght.css';
  import { nl } from '#lib/i18n/nl.ts';

  let { data, children } = $props();
</script>

<header>
  <strong>Dreamkit <span>Image Creator</span></strong>
  {#if data.signedIn}
    <form method="POST" action="/auth/logout"><button>{nl.signOut}</button></form>
  {/if}
</header>
{@render children()}

<style>
  :global(body) {
    margin: 0;
    color: #191933;
    background: #faf9f6;
    font:
      1rem/1.5 'Inter Variable',
      sans-serif;
  }
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    box-sizing: border-box;
    min-height: 4.5rem;
    padding: 0.7rem 5%;
    border-bottom: 1px solid #dedde3;
  }
  span {
    font-weight: 400;
    margin-left: 0.5rem;
  }
  button {
    min-height: 48px;
    padding-inline: 1rem;
    border: 1px solid #858594;
    border-radius: 0.6rem;
    background: white;
    color: inherit;
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  @media (hover: hover) {
    button:hover {
      border-color: #4831ba;
      box-shadow: inset 0 0 0 1px #4831ba;
    }
  }
  button:active {
    transform: translateY(2px);
  }
  button:focus-visible {
    outline: 3px solid #11728d;
    outline-offset: 3px;
  }
</style>
