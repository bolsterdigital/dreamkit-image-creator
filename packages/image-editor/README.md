# dreamkit-image-editor

MIT-licensed Svelte 5 editor for local PNG cards. The host supplies a validated `dreamkit.brand-profile/draft-1` snapshot and its authorised assets. There is no network service or required font bundle.

```svelte
<script lang="ts">
  import { Editor, en, draftBrandProfile } from 'dreamkit-image-editor';
  // The host loads these from its own authorised sources.
  import { snapshot, readFont, readLogo, storeImage } from './host';
  const profile = draftBrandProfile.parse(snapshot);
</script>

<main>
  <Editor
    contextKey="site-a-snapshot-1"
    profiles={[profile]}
    messages={en}
    resolveFont={readFont}
    resolveLogo={readLogo}
    saveAction={{ label: 'Save image', busyLabel: 'Saving…', save: storeImage }}
  />
</main>
```

- Use a new `contextKey` when switching hosts or snapshots. The editor keeps the snapshot for that context. Unmounting discards the local design and pending decode results.
- `resolveFont` accepts a profile font and returns either verified uploaded `ArrayBuffer` bytes or the host's static catalogue `url`, plus a CSS font weight or variable weight range as `weight`. The loader checks uploaded asset hashes and distinguishes actual sources in its canvas font families. The host owns the font licenses, source selection and access. `resolveLogo` returns a `Blob` whose bytes match the logo reference hash.
- The default photo picker accepts one local File and supports drop. Supply a `photoPicker` snippet to use an existing media chooser. The snippet receives `select(file)`, `remove()`, `busy`, `loading` and `name`. The host then shows the name of the chosen photo; the editor reports loading and a missing photo in its status line. `sourcePhoto` can initialise a design with a File. The original source stays local to the editor.
- `messages` can be `nl`, `en` or a host catalog of type `EditorMessages`. `showHeading={false}` puts the page heading under host control. The editor fits inside the host's main element. Supply `initialTitle` and `initialCaption` to set the initial copy.
- Omit `saveAction` for download-only operation. The callback receives current PNG bytes, title, alt text, format and a stable content identifier for the displayed revision. The host owns upload, progress, destination, idempotency and error recovery. Return `{ message }` or `{ message, complete: { label, action } }` for a completion action. A rejected callback displays a recovery message. PNG download and save consume the same canvas. An `actions` snippet can render host buttons using the supplied labels, enabled/busy states, description ID and callbacks.
- Optional `onReady` and `onDownload` callbacks receive no arguments. The first runs once per mounted editor after its first exportable preview. The second runs after the browser is asked to download a valid PNG. The browser does not report whether the user ultimately saves the file. CMS save does not call `onDownload`.

The `profile`, `contrast`, `photo`, `card`, `fonts`, `logo`, `messages` and `text` subpaths expose typed source modules. Compile with Svelte 5 and a TypeScript-aware bundler. The editor renders in a browser with Canvas, FontFace, ImageBitmap and Web Crypto in a secure context. SSR provides the initial controls and hydration loads the assets. The package uses scoped styles and canvas rendering with no font or image CDN.

When validating profiles in the browser under a strict CSP, configure Zod in the host’s client entry point before importing route schemas (`import { z } from 'zod'; z.config({ jitless: true })`). Mycel already does this.
