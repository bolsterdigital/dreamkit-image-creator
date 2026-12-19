import type { PageLoad } from './$types';
export const load: PageLoad = ({ url }) => ({
  language: url.searchParams.get('lang') === 'en' ? ('en' as const) : ('nl' as const),
});
