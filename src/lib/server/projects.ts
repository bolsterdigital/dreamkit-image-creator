// The project registry: which organisation, ZITADEL project and roles open a
// project. It is configuration (IMAGE_CREATOR_PROJECTS), so a new project needs
// no code change. A mistake stops the app at the start; without the variable no
// project opens. Only access.ts hands a project to a route.
import { z } from 'zod';
import { parseStrictJson } from './json.ts';

const variable = 'IMAGE_CREATOR_PROJECTS';
/** The form of a project key, the same as Portal's and as a project address. */
export const projectKey = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const zitadelId = z.string().regex(/^[0-9]{1,32}$/);
const role = z.string().regex(/^[a-z0-9:_-]{1,128}$/);
const schema = z.strictObject({
  zitadelProjectId: zitadelId,
  projects: z.record(
    z.string().regex(projectKey).max(64),
    z.strictObject({
      name: z.string().trim().min(1).max(100),
      orgId: zitadelId,
      role,
      /** Without it nobody manages the brand of this project. */
      brandRole: role.optional(),
    }),
  ),
});

export interface Project {
  key: string;
  name: string;
  orgId: string;
  role: string;
  brandRole?: string;
}

export interface Registry {
  zitadelProjectId: string;
  projects: ReadonlyMap<string, Project>;
}

export function readRegistry(env: Record<string, string | undefined> = process.env) {
  const value = env[variable];
  if (value === undefined) return undefined;
  let input: unknown;
  try {
    input = parseStrictJson(value);
  } catch (error) {
    throw new Error(`${variable} is not JSON without duplicate keys: ${(error as Error).message}`);
  }
  const { data, error } = schema.safeParse(input);
  if (error) {
    const issues = error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`);
    throw new Error(`${variable} is invalid. ${issues.join('; ')}`);
  }
  const projects = new Map<string, Project>();
  // Within one organisation every role names one project and one purpose, so a
  // grant can never open two projects or manage a brand it does not edit.
  const roles = new Map<string, string>();
  for (const [key, project] of Object.entries(data.projects)) {
    for (const name of [project.role, project.brandRole]) {
      if (name === undefined) continue;
      const seen = roles.get(project.orgId + ' ' + name);
      if (seen) throw new Error(`${variable} is invalid. ${key}: role ${name} is also in ${seen}`);
      roles.set(project.orgId + ' ' + name, key);
    }
    projects.set(key, { key, ...project });
  }
  return { zitadelProjectId: data.zitadelProjectId, projects } satisfies Registry;
}

export const registry = readRegistry();
