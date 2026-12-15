// Projects leave this module only after a fresh look at the user's own grants.
import { error, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { projects, zitadelProjectId, type Project } from './projects.ts';
import { reason, type Session } from './session.ts';

export type Access = Project | 'signed-out' | 'denied' | 'unavailable';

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
    const granted =
      grants[0]?.state === 'USER_GRANT_STATE_ACTIVE' && grants[0].roleKeys.includes(project.role);
    return granted ? project : 'denied';
  } catch (cause) {
    console.warn('[auth] grant lookup failed:', reason(cause));
    return 'unavailable';
  }
}

function unavailable(code: string) {
  return Object.assign(new Error(code), { code });
}

/** The one way for a route to reach project data. */
export function requireProject({ access, signIn }: { access?: Access; signIn?: string }): Project {
  if (typeof access === 'object') return access;
  if (signIn) redirect(303, signIn, { external: true });
  if (access === 'unavailable') error(503, 'Grants unavailable');
  if (access === 'signed-out') error(401, 'Signed out');
  error(403, 'No access');
}
