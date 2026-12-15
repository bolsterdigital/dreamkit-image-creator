import { requireProject } from '#lib/server/access.ts';

export function load({ locals }) {
  const { name, profiles } = requireProject(locals);
  return { name, profiles };
}
