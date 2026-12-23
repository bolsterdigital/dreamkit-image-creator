// Emit a Raw Compose definition without resolving any environment variables.
// node scripts/production-compose.ts protected|released
import { readFileSync } from 'node:fs';

const phase = process.argv[2];
if (process.argv.length !== 3 || (phase !== 'protected' && phase !== 'released')) {
  console.error('Kies protected of released');
  process.exit(1);
}

const source = readFileSync(new URL('../deploy/production/compose.yaml', import.meta.url), 'utf8');
const preview =
  "      - 'traefik.http.routers.image-creator-production.middlewares=image-creator-production-brake@docker,image-creator-production-preview@docker'";
const released =
  "      - 'traefik.http.routers.image-creator-production.middlewares=image-creator-production-released@docker'";
if (source.split('\n').filter((line) => line === preview).length !== 1) {
  console.error('Verwacht exact één vaste productievoorproef-label');
  process.exit(1);
}
process.stdout.write(phase === 'released' ? source.replace(preview, released) : source);
