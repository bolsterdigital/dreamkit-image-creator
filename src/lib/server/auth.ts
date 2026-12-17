// The one session store of this process. Without complete settings or a project
// registry there is no store, and every project route answers as unavailable.
import { registry } from './projects.ts';
import { createSessions, readSettings } from './session.ts';

export { registry };
export const settings = readSettings();
export const sessions = settings && registry && createSessions(settings, registry.zitadelProjectId);
