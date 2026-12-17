// The CMS pages each project may send an image to. The values are public, but
// they decide where an image can go, so a mistake stops the app at the start.
import { z } from 'zod';
import type { Destination } from '../cms.ts';
import { registry, type Project } from './projects.ts';

const variable = 'IMAGE_CREATOR_DESTINATIONS';
const text = z.string().trim().min(1).max(100);
const origin = z.string().refine((value) => {
  // A wildcard parses as a host name, but no browser ever reports that origin.
  if (!URL.canParse(value) || value.includes('*')) return false;
  const url = new URL(value);
  const local = url.protocol === 'http:' && url.hostname === 'localhost';
  return (url.protocol === 'https:' || local) && url.origin === value;
}, 'expected an exact https origin');
const schema = (projects: ReadonlyMap<string, Project>) =>
  z.record(
    z.string().refine((key) => projects.has(key), 'unknown project'),
    z.array(z.strictObject({ name: text, origin, site: text.optional() })),
  );

export function readDestinations(
  env: Record<string, string | undefined> = process.env,
  projects: ReadonlyMap<string, Project> = registry?.projects ?? new Map(),
): ReadonlyMap<string, Destination[]> {
  const value = env[variable];
  if (value === undefined) return new Map();
  let input: unknown;
  try {
    input = JSON.parse(value);
  } catch {
    throw new Error(variable + ' is not JSON');
  }
  const { data, error } = schema(projects).safeParse(input);
  if (error) {
    const issues = error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`);
    throw new Error(`${variable} is invalid. ${issues.join('; ')}`);
  }
  return new Map(Object.entries(data));
}

export const destinations = readDestinations();
