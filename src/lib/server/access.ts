// Projects leave this module only after a fresh look at the user's own grants.
import { error, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import type { Project, Registry } from './projects.ts';
import { reason, type Session } from './session.ts';

/** A project the user may open, and whether they may also manage its brand. */
export interface Granted extends Project {
  brandAdmin: boolean;
}

export type Access = Granted | 'signed-out' | 'denied' | 'unavailable';

const pageSize = 1000;
const id = z.string().min(1);
// Protobuf JSON leaves out zero values and empty lists.
const answer = z.object({
  details: z.object({ totalResult: z.string().default('0') }),
  result: z
    .array(
      z.object({
        grantId: id,
        userId: id,
        orgId: id,
        projectId: id,
        roleKeys: z.array(z.string()).default([]),
        state: z.string().optional(),
      }),
    )
    .default([]),
});

export async function projectAccess(
  issuer: string,
  session: Session,
  projectKey: string,
  { zitadelProjectId, projects }: Registry,
): Promise<Access> {
  try {
    const response = await fetch(issuer + '/auth/v1/usergrants/me/_search', {
      method: 'POST',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
      headers: {
        Authorization: 'Bearer ' + session.accessToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: { offset: '0', limit: pageSize, asc: true } }),
    });
    if (response.status === 401) return 'signed-out';
    if (response.status !== 200) throw unavailable('HTTP ' + response.status);

    const { details, result } = answer.parse(await response.json());
    if (
      details.totalResult !== String(result.length) ||
      new Set(result.map((grant) => grant.grantId)).size !== result.length ||
      result.some((grant) => grant.userId !== session.sub)
    )
      throw unavailable('incomplete or foreign answer');

    const project = projects.get(projectKey);
    if (!project) return 'denied';
    const grants = result.filter(
      (grant) => grant.projectId === zitadelProjectId && grant.orgId === project.orgId,
    );
    if (grants.length > 1) throw unavailable('more than one grant for one organisation');
    const [grant] = grants;
    if (grant?.state !== 'USER_GRANT_STATE_ACTIVE' || !grant.roleKeys.includes(project.role))
      return 'denied';
    // Managing adds to editing: both roles in this one active grant.
    const brandAdmin = !!project.brandRole && grant.roleKeys.includes(project.brandRole);
    return { ...project, brandAdmin };
  } catch (cause) {
    console.warn('[auth] grant lookup failed:', reason(cause));
    return 'unavailable';
  }
}

function unavailable(code: string) {
  return Object.assign(new Error(code), { code });
}

/** The one way for a route to reach project data. */
export function requireProject({ access, signIn }: { access?: Access; signIn?: string }): Granted {
  if (typeof access === 'object') return access;
  if (signIn) redirect(303, signIn, { external: true });
  if (access === 'unavailable') error(503, 'Grants unavailable');
  if (access === 'signed-out') error(401, 'Signed out');
  error(403, 'No access');
}

/** The one way for a route to reach the brand management of a project. */
export function requireBrandAdmin(locals: { access?: Access; signIn?: string }): Granted {
  const project = requireProject(locals);
  if (!project.brandAdmin) error(403, { message: 'Not a brand manager', reason: 'brand' });
  return project;
}
