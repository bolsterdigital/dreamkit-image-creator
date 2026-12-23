import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { burst } from '../scripts/brake.ts';
import { readRegistry } from '../src/lib/server/projects.ts';
import { readDestinations } from '../src/lib/server/destinations.ts';

const synthetic = {
  SOURCE_COMMIT: 'a'.repeat(40),
  IMAGE_CREATOR_PRODUCTION_UUID: 'synthetic-production-uuid',
  IMAGE_CREATOR_OIDC_CLIENT_SECRET: 'synthetic-oidc',
  IMAGE_CREATOR_DB_BOOTSTRAP_PASSWORD: 'synthetic-bootstrap',
  IMAGE_CREATOR_DB_OWNER_PASSWORD: 'synthetic-owner',
  IMAGE_CREATOR_DB_RUNTIME_PASSWORD: 'synthetic-runtime',
  IMAGE_CREATOR_PROXY_MIDDLEWARE: '',
  IMAGE_CREATOR_ANALYTICS: '',
};
const guarded = 'image-creator-production-brake@docker,image-creator-production-preview@docker';
function render(
  target: 'production' | 'staging',
  changes: Record<string, string | undefined> = {},
  definition?: string,
) {
  // Read no .env files; the Compose process receives only synthetic settings.
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, ...synthetic, ...changes };
  return spawnSync(
    'docker',
    [
      'compose',
      '--env-file',
      '/dev/null',
      '--project-directory',
      '.',
      '-p',
      `dki-test-${target}`,
      '-f',
      definition === undefined ? `deploy/${target}/compose.yaml` : '-',
      'config',
      '--format',
      'json',
    ],
    { env, encoding: 'utf8', input: definition },
  );
}
function config(target: 'production' | 'staging', changes = {}, definition?: string) {
  const result = render(target, changes, definition);
  assert.equal(result.status, 0, 'docker compose config must succeed');
  return JSON.parse(result.stdout);
}

test('production Compose registers only the delivered project and origin, without CMS or staging roles', () => {
  const { environment: env } = config('production').services.app;
  assert.equal(env.APP_GIT_SHA, synthetic.SOURCE_COMMIT);
  assert.equal(env.ORIGIN, 'https://beeldmaker.dreamkit.eu');
  assert.equal(env.IMAGE_CREATOR_OIDC_ISSUER, 'https://auth.dreamkit.eu');
  assert.equal(env.IMAGE_CREATOR_OIDC_CLIENT_ID, '404940932958388227');
  const registry = readRegistry(env)!;
  assert.equal(registry.zitadelProjectId, '404940930676686851');
  assert.deepEqual(
    [...registry.projects.values()],
    [
      {
        key: 'dreamkit',
        name: 'Dreamkit',
        orgId: '2026121900000000109',
        role: 'image-creator:dreamkit',
        brandRole: 'image-creator-brand:dreamkit',
      },
    ],
  );
  assert.equal(readDestinations(env, registry.projects).size, 0);
  assert.equal(env.IMAGE_CREATOR_ANALYTICS, '0');
  assert.equal(
    config('production', { IMAGE_CREATOR_ANALYTICS: '1' }).services.app.environment
      .IMAGE_CREATOR_ANALYTICS,
    '1',
  );
});

test('production resources and runtime credentials are distinct from staging and migration', () => {
  const production = config('production');
  const staging = config('staging', {
    IMAGE_CREATOR_OIDC_CLIENT_SECRET: 'synthetic-staging-oidc',
    IMAGE_CREATOR_DB_BOOTSTRAP_PASSWORD: 'synthetic-staging-bootstrap',
    IMAGE_CREATOR_DB_RUNTIME_PASSWORD: 'synthetic-staging-runtime',
  });
  assert.equal(
    staging.services.app.environment.IMAGE_CREATOR_OIDC_CLIENT_SECRET,
    'synthetic-staging-oidc',
  );
  assert.notEqual(
    staging.services.app.environment.IMAGE_CREATOR_OIDC_CLIENT_ID,
    production.services.app.environment.IMAGE_CREATOR_OIDC_CLIENT_ID,
  );
  const { app, db } = production.services;
  assert.deepEqual(Object.keys(app.networks).sort(), ['db', 'proxy']);
  assert.deepEqual(Object.keys(db.networks), ['db']);
  assert.equal(db.labels['traefik.enable'], 'false');
  assert.equal(production.networks.db.internal, true);
  assert.equal(production.networks.proxy.external, true);
  assert.equal(production.networks.proxy.name, synthetic.IMAGE_CREATOR_PRODUCTION_UUID);
  assert.equal(app.labels['traefik.docker.network'], production.networks.proxy.name);
  for (const kind of ['networks', 'volumes']) {
    const names = Object.values(staging[kind]).map((value) => (value as { name: string }).name);
    for (const value of Object.values(production[kind]))
      assert.ok(!names.includes((value as { name: string }).name));
  }
  assert.equal(db.volumes[0].target, '/var/lib/postgresql/data');
  assert.equal(db.volumes[0].source, 'image-creator-production-db');
  for (const service of [app, db]) {
    assert.equal(service.ports, undefined);
    assert.equal(service.read_only, true);
    assert.deepEqual(service.cap_drop, ['ALL']);
  }
  assert.equal(app.environment.IMAGE_CREATOR_DB_MODE, 'runtime');
  assert.equal(
    app.environment.DATABASE_URL,
    'postgres://image_creator_runtime@db:5432/image_creator',
  );
  assert.equal(app.environment.PGPASSWORD, synthetic.IMAGE_CREATOR_DB_RUNTIME_PASSWORD);
  assert.equal(
    app.environment.IMAGE_CREATOR_OIDC_CLIENT_SECRET,
    synthetic.IMAGE_CREATOR_OIDC_CLIENT_SECRET,
  );
  assert.deepEqual(db.environment, {
    POSTGRES_USER: 'image_creator_bootstrap',
    POSTGRES_DB: 'image_creator',
    POSTGRES_PASSWORD: synthetic.IMAGE_CREATOR_DB_BOOTSTRAP_PASSWORD,
  });
  for (const password of [
    synthetic.IMAGE_CREATOR_DB_OWNER_PASSWORD,
    synthetic.IMAGE_CREATOR_DB_BOOTSTRAP_PASSWORD,
    'synthetic-staging-bootstrap',
    'synthetic-staging-runtime',
    'synthetic-staging-oidc',
  ])
    assert.ok(!JSON.stringify(app).includes(password));
  assert.ok(!JSON.stringify(db).includes(synthetic.IMAGE_CREATOR_DB_RUNTIME_PASSWORD));
  assert.ok(!JSON.stringify(app.build).includes(synthetic.IMAGE_CREATOR_OIDC_CLIENT_SECRET));
  assert.ok(!JSON.stringify(app.build).includes(synthetic.IMAGE_CREATOR_DB_RUNTIME_PASSWORD));
});

test('staging runs on the same database contract as production', () => {
  const [staging, production] = [config('staging'), config('production')].map(
    ({ services: { app, db } }) => ({
      app: [
        app.environment.IMAGE_CREATOR_DB_MODE,
        app.environment.DATABASE_URL,
        app.environment.PGPASSWORD,
      ],
      db: [db.environment, db.healthcheck, db.networks, db.read_only, db.cap_drop],
    }),
  );
  assert.deepEqual(staging, production);
  for (const name of ['IMAGE_CREATOR_DB_RUNTIME_PASSWORD', 'IMAGE_CREATOR_DB_BOOTSTRAP_PASSWORD']) {
    const result = render('staging', { [name]: '' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, new RegExp(name));
  }
});

test('on both apps the brake counts a guess before Basic refuses it, and a pause does not reset it', () => {
  for (const [target, brake, basic] of [
    ['production', 'image-creator-production-brake', 'image-creator-production-preview'],
    ['staging', 'image-creator-staging-brake', 'image-creator-participants'],
  ] as const) {
    const labels: Record<string, string> = config(target).services.app.labels;
    assert.equal(
      labels[`traefik.http.routers.image-creator-${target}.middlewares`],
      `${brake}@docker,${basic}@docker`,
    );
    const prefix = `traefik.http.middlewares.${brake}.`;
    // Nothing else: a source from X-Forwarded-For would let a guesser pick an address.
    assert.deepEqual(
      Object.fromEntries(
        Object.entries(labels)
          .filter(([key]) => key.startsWith(prefix))
          .map(([key, value]) => [key.slice(prefix.length), value]),
      ),
      { 'ratelimit.average': '1', 'ratelimit.period': '1m', 'ratelimit.burst': '300' },
    );
    assert.equal(burst(target), 300);
  }
});

test('production fails rendering without its required settings and fixes protected router labels', () => {
  for (const name of [
    'SOURCE_COMMIT',
    'IMAGE_CREATOR_PRODUCTION_UUID',
    'IMAGE_CREATOR_OIDC_CLIENT_SECRET',
    'IMAGE_CREATOR_DB_RUNTIME_PASSWORD',
    'IMAGE_CREATOR_DB_BOOTSTRAP_PASSWORD',
  ]) {
    const result = render('production', { [name]: '' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, new RegExp(name));
  }
  const k = 'traefik.http.routers.image-creator-production.middlewares';
  const protectedLabels = config('production').services.app.labels;
  assert.equal(protectedLabels[k], guarded);
  assert.equal(
    protectedLabels['traefik.http.routers.image-creator-production.rule'],
    'Host(`beeldmaker.dreamkit.eu`)',
  );
  assert.equal(
    protectedLabels['traefik.http.routers.image-creator-production.entrypoints'],
    'https',
  );
  assert.equal(protectedLabels['traefik.http.routers.image-creator-production.tls'], 'true');
  assert.equal(
    protectedLabels['traefik.http.routers.image-creator-production.observability.accesslogs'],
    'false',
  );
  assert.equal(
    protectedLabels['traefik.http.routers.image-creator-production.observability.tracing'],
    'false',
  );
  assert.equal(
    protectedLabels[
      'traefik.http.middlewares.image-creator-production-preview.basicauth.removeheader'
    ],
    'true',
  );
  assert.equal(
    protectedLabels[
      'traefik.http.middlewares.image-creator-production-preview.basicauth.usersfile'
    ],
    '/traefik/image-creator-production.htpasswd',
  );
  assert.equal(
    protectedLabels['traefik.http.middlewares.image-creator-production-preview.basicauth.realm'],
    'Dreamkit productievoorproef',
  );
});

test('only the protected middleware is rendered from the base definition, regardless of environment', () => {
  const key = 'traefik.http.routers.image-creator-production.middlewares';
  for (const value of [
    undefined,
    '',
    '   ',
    'unknown@docker',
    'image-creator-participants@docker',
    'image-creator-production-released@docker',
    'image-creator-production-preview@docker,image-creator-participants@docker',
  ]) {
    assert.equal(
      config('production', { IMAGE_CREATOR_PROXY_MIDDLEWARE: value }).services.app.labels[key],
      guarded,
      JSON.stringify(value),
    );
  }
});

test('explicit raw release definition changes only the router middleware and ignores environment overrides', () => {
  const key = 'traefik.http.routers.image-creator-production.middlewares';
  const protectedSource = readFileSync('deploy/production/compose.yaml', 'utf8');
  const protectedConfig = config('production');
  const releasedSource = protectedSource.replace(
    `${key}=${guarded}`,
    `${key}=image-creator-production-released@docker`,
  );
  const releasedConfig = structuredClone(protectedConfig);
  releasedConfig.services.app.labels[key] = 'image-creator-production-released@docker';
  for (const phase of ['protected', 'released']) {
    const result = spawnSync(process.execPath, ['scripts/production-compose.ts', phase], {
      env: { ...synthetic, IMAGE_CREATOR_PROXY_MIDDLEWARE: 'image-creator-participants@docker' },
      encoding: 'utf8',
    });
    assert.equal(result.status, 0);
    assert.equal(result.stdout, phase === 'protected' ? protectedSource : releasedSource);
    assert.deepEqual(
      config(
        'production',
        { IMAGE_CREATOR_PROXY_MIDDLEWARE: 'image-creator-participants@docker' },
        result.stdout,
      ),
      phase === 'protected' ? protectedConfig : releasedConfig,
    );
  }
  for (const args of [
    [],
    [''],
    ['   '],
    ['staging'],
    ['protected,released'],
    ['released', 'protected'],
  ]) {
    const result = spawnSync(process.execPath, ['scripts/production-compose.ts', ...args], {
      encoding: 'utf8',
    });
    assert.notEqual(result.status, 0);
    assert.equal(result.stdout, '');
  }
});
