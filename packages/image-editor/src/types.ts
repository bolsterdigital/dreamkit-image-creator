import type { Snippet } from 'svelte';
import type { DraftBrandProfile } from './brand/profile.ts';
import type { FontResolver } from './brand/load-fonts.ts';
import type { LogoResolver } from './brand/logo.ts';
import type { EditorMessages } from './messages.ts';
import type { Format } from './photo.ts';

export interface ExportImage {
  bytes: Uint8Array<ArrayBuffer>;
  title: string;
  alt: string;
  format: Format;
  /** Stable while the same design and alt text are shown. */
  content: string;
}
export interface SaveResult {
  message: string;
  complete?: { label: string; action: () => void };
}
export interface SaveAction {
  label: string;
  hint?: string;
  busyLabel: string;
  save: (image: ExportImage) => Promise<SaveResult>;
}
export interface PhotoPicker {
  select: (file: File) => Promise<void>;
  remove: () => void;
  busy: boolean;
  loading: boolean;
  name?: string;
}
export interface EditorActions {
  download: { label: string; disabled: boolean; run: () => void };
  save?: {
    label: string;
    disabled: boolean;
    busy: boolean;
    descriptionId?: string;
    run: () => void | Promise<void>;
  };
}
export interface EditorProps {
  /** Change when the host context changes. A new editor discards the old local design and in-flight loads. */
  contextKey: string;
  profiles: [DraftBrandProfile, ...DraftBrandProfile[]];
  resolveFont: FontResolver;
  resolveLogo: LogoResolver;
  messages: EditorMessages;
  sourcePhoto?: File;
  photoPicker?: Snippet<[PhotoPicker]>;
  saveAction?: SaveAction;
  /** Called once when the first exportable preview is rendered. */
  onReady?: () => void;
  /** Called after initiating a valid PNG download, without image or profile data. */
  onDownload?: () => void;
  actions?: Snippet<[EditorActions]>;
  showHeading?: boolean;
  initialTitle?: string;
  initialCaption?: string;
}
