import { requireProject } from '#lib/server/access.ts';
import { publishedProfiles } from '#lib/server/brands.ts';
import { requireDatabase } from '#lib/server/database.ts';
import { destinations } from '#lib/server/destinations.ts';

export async function load({ locals }) {
  const { key, name } = requireProject(locals);
  // The latest published revision of each live profile, never a draft.
  const profiles = await publishedProfiles(requireDatabase(), key);
  return { name, profiles, destinations: destinations.get(key) ?? [] };
}
