<script lang="ts">
  import Editor from './Editor.svelte';
  import type { EditorProps } from './types.ts';
  let { contextKey, ...props }: EditorProps = $props();
</script>

{#key contextKey}
  <Editor {...props} />
{/key}
