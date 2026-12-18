import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import sharp from 'sharp';
import { normalizeLogo } from '../src/lib/server/logos.ts';

const root = process.cwd();
const host = mkdtempSync(join(tmpdir(), 'image-editor-package-'));
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
try {
  cpSync(resolve('package-probe/host'), host, {
    recursive: true,
    filter: (source) => !['.svelte-kit', 'build', 'node_modules'].includes(basename(source)),
  });
  const [pack] = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--pack-destination', host, './packages/image-editor'], {
      encoding: 'utf8',
    }),
  );
  console.log('Pack:', JSON.stringify(pack, null, 2));
  if (
    pack.files.some(
      ({ path }: { path: string }) =>
        !['package.json', 'LICENSE', 'README.md'].includes(path) && !path.startsWith('src/'),
    ) ||
    !pack.files.some(({ path }: { path: string }) => path === 'LICENSE')
  )
    throw new Error('Unexpected package contents');
  renameSync(join(host, pack.filename), join(host, 'editor.tgz'));
  const staticDir = join(host, 'static');
  mkdirSync(staticDir);
  cpSync(
    'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
    join(staticDir, 'inter.woff2'),
  );
  const own = readFileSync('node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2');
  writeFileSync(join(staticDir, 'own.woff2'), own);
  const logo = await normalizeLogo(
    await sharp({ create: { width: 200, height: 100, channels: 4, background: '#ff00ffff' } })
      .png()
      .toBuffer(),
  );
  writeFileSync(join(staticDir, 'logo.png'), logo.bytes);
  const photo = await sharp({
    create: { width: 1600, height: 1400, channels: 3, background: '#faab12' },
  })
    .png()
    .toBuffer();
  writeFileSync(join(staticDir, 'photo.png'), photo);
  const first = JSON.parse(readFileSync('fixtures/brands/pilot-atelier.json', 'utf8'));
  first.revision = 2;
  first.typography.heading = {
    family: 'Merk Sans',
    weight: 700,
    face: { kind: 'asset', asset: { id: 'own-font', sha256: hash(own) } },
  };
  first.logo = { id: 'own-logo', sha256: hash(logo.bytes) };
  const second = JSON.parse(readFileSync('fixtures/brands/pilot-atelier-campagne.json', 'utf8'));
  writeFileSync(join(host, 'src/routes/profiles.json'), JSON.stringify([first, second]));
  // Outside the repository: npm cannot find the app workspace or its node_modules.
  execFileSync('npm', ['install', '--ignore-scripts', '--prefer-offline'], {
    cwd: host,
    stdio: 'inherit',
  });
  execFileSync('npm', ['run', 'check'], { cwd: host, stdio: 'inherit' });
  execFileSync('npm', ['run', 'build'], { cwd: host, stdio: 'inherit' });
  const args = process.argv.slice(2);
  execFileSync('npx', ['playwright', 'test', '--config', 'playwright.package.config.ts', ...args], {
    cwd: root,
    env: { ...process.env, IMAGE_EDITOR_PROBE_DIR: host, E2E_HTTPS: '1' },
    stdio: 'inherit',
  });
} finally {
  rmSync(host, { recursive: true, force: true });
}
