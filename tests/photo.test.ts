import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { centered, dimensions, geometry, rasterInfo } from '../src/lib/photo.ts';
import { normalizeLogo } from '../src/lib/server/logos.ts';

test('cover respects format, source and zoom', () => {
  assert.deepEqual(dimensions('staand'), { width: 1080, height: 1350 });
  assert.deepEqual(geometry(2160, 1080, 'vierkant', centered()), {
    scale: 1,
    sw: 1080,
    sh: 1080,
    sx: 540,
    sy: 0,
  });
  assert.equal(geometry(1080, 1350, 'staand', centered()).scale, 1);
  assert.equal(geometry(1080, 1350, 'staand', { x: 1, y: 1, zoom: 2 }).scale, 2);
  assert.equal(geometry(1080, 2160, 'vierkant', { x: 0, y: 1, zoom: 1 }).sy, 1080);
});

test('static raster dimensions and logo normalization', async () => {
  const image = sharp({
    create: { width: 800, height: 400, channels: 4, background: '#ff00ff80' },
  });
  for (const format of ['png', 'webp', 'jpeg'] as const) {
    const bytes = await image.clone().toFormat(format).toBuffer();
    assert.deepEqual(rasterInfo(bytes), { width: 800, height: 400 });
    if (format !== 'jpeg') {
      const logo = await normalizeLogo(bytes);
      assert.equal(logo.width, 512);
      assert.equal(logo.height, 256);
      assert.equal((await sharp(logo.bytes).metadata()).hasAlpha, true);
    } else await assert.rejects(normalizeLogo(bytes));
  }
  await assert.rejects(normalizeLogo(Buffer.from('not an image')));
});
