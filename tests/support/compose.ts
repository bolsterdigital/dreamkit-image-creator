// Reads a JSON setting of the app from the staging Compose file, for the tests and
// for the rehearsal of the staging proof (e2e/staging/editor.ts).
import { readFileSync } from 'node:fs';

const stagingCompose = () =>
  readFileSync(new URL('../../deploy/staging/compose.yaml', import.meta.url), 'utf8');

/**
 * The value of a folded block (`NAME: >-`) as the container gets it: every line
 * that is indented deeper than the key, joined with spaces. Whatever key follows
 * ends the block, so the order of the fields does not matter.
 */
export function composeSetting(name: string, compose = stagingCompose()) {
  const block = new RegExp(`^( +)${name}: >-\\n((?:\\1 +\\S.*\\n)+)`, 'm').exec(compose)?.[2];
  if (!block) throw new Error(`${name} staat niet als gevouwen blok in de Compose van staging`);
  return block
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ');
}
