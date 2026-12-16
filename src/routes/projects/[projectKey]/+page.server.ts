import { requireProject } from '#lib/server/access.ts';
import { destinations } from '#lib/server/destinations.ts';

export function load({ locals, params }) {
  const { name, profiles } = requireProject(locals);
  return { name, profiles, destinations: destinations.get(params.projectKey) ?? [] };
}
