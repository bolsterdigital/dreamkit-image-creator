import { requireProject } from '#lib/server/access.ts';

export function load({ locals }) {
  const { key, name, brandAdmin } = requireProject(locals);
  return { project: { key, name, brandAdmin } };
}
