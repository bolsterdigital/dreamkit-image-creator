import { requireProject } from '#lib/server/access.ts';
import { publishedProfiles } from '#lib/server/brands.ts';
import { requireDatabase } from '#lib/server/database.ts';
import { destinations } from '#lib/server/destinations.ts';
import { analyticsEnabled } from '#lib/server/analytics.ts';

export async function load({ locals, url }) {
  const { key, name } = requireProject(locals);
  // The latest published revision of each live profile, never a draft.
  const profiles = await publishedProfiles(requireDatabase(), key);
  const analytics = analyticsEnabled(url.origin);
  return { name, profiles, destinations: destinations.get(key) ?? [], analytics };
}
