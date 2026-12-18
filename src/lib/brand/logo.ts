import type { DraftBrandProfile } from './profile.ts';

export type LogoRef = NonNullable<DraftBrandProfile['logo']>;
export type LogoChoice = LogoRef & { width: number; height: number };

export async function loadLogo(projectKey: string, logo: LogoRef) {
  const response = await fetch(
    '/projects/' + encodeURIComponent(projectKey) + '/logos/' + encodeURIComponent(logo.id),
  );
  if (!response.ok) throw new Error('Logo niet beschikbaar.');
  const bytes = await response.arrayBuffer();
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
  if (hash !== logo.sha256) throw new Error('Logo niet beschikbaar.');
  return createImageBitmap(new Blob([bytes], { type: 'image/png' }));
}
