import { json } from '@sveltejs/kit';

export function GET() {
  return json({ ok: true, version: process.env.APP_GIT_SHA ?? 'local' });
}
