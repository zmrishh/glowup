/**
 * Removes near-white backgrounds from card PNG assets.
 * Walks every pixel: if R, G, B are all above the threshold, sets alpha = 0.
 * Also feathers semi-transparent pixels on the edge for anti-aliasing.
 */

import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const THRESHOLD = 230;   // pixels brighter than this in all channels become transparent
const FEATHER = 200;     // pixels in range [FEATHER, THRESHOLD] get proportional alpha

const FILES = [
  'card-look.png',
  'card-check.png',
  'card-history.png',
  'card-settings.png',
];

async function removeBg(file) {
  const inputPath = join(__dirname, '../assets/cards', file);
  const outputPath = inputPath; // overwrite in-place

  const image = sharp(inputPath);
  const { width, height } = await image.metadata();

  const raw = await image
    .ensureAlpha()
    .raw()
    .toBuffer();

  const data = new Uint8ClampedArray(raw.buffer);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const brightness = Math.min(r, g, b);

    if (brightness >= THRESHOLD) {
      data[i + 3] = 0; // fully transparent
    } else if (brightness >= FEATHER) {
      // proportional feather: bright = more transparent
      const alpha = 1 - (brightness - FEATHER) / (THRESHOLD - FEATHER);
      data[i + 3] = Math.round(alpha * 255);
    }
  }

  await sharp(Buffer.from(data.buffer), {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toFile(outputPath);

  console.log(`✓ ${file}`);
}

for (const file of FILES) {
  await removeBg(file);
}

console.log('Done.');
