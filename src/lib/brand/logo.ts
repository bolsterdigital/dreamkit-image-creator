import { loadLogo as loadResolvedLogo, type LogoRef } from '@dreamkit/image-editor/logo';
export type { LogoRef } from '@dreamkit/image-editor/logo';
export type LogoChoice = LogoRef & { width: number; height: number };

export async function resolveLogo(projectKey: string, logo: LogoRef) {
  const response = await fetch(
    '/projects/' + encodeURIComponent(projectKey) + '/logos/' + encodeURIComponent(logo.id),
  );
  if (!response.ok) throw new Error('Logo niet beschikbaar.');
  return response.blob();
}

export function loadLogo(projectKey: string, logo: LogoRef) {
  return loadResolvedLogo((ref) => resolveLogo(projectKey, ref), logo);
}
