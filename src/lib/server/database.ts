// The one database of this process. The server checks its schema before it listens.
import { error } from '@sveltejs/kit';
import { createDatabase, type Db } from './db/index.ts';

const url = process.env.DATABASE_URL;
export const database: Db | undefined = url ? createDatabase(url) : undefined;

export function requireDatabase(): Db {
  if (!database) error(503, 'Database unavailable');
  return database;
}
