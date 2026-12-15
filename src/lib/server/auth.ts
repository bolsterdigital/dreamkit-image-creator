// The one session store of this process. Without complete settings there is no
// store, and every project route answers as unavailable.
import { createSessions, readSettings } from './session.ts';

export const settings = readSettings();
export const sessions = settings && createSessions(settings);
