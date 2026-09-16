/**
 * Generates every logo image from one photo.
 *
 *   npm run icons
 *
 * Input:   assets/logo.jpg   (the lion photo)
 * Outputs: src/extension/public/icons/icon-{16,32,48,128}.png   Chrome toolbar + extension icons
 *          src/assets/logo.png                                   Header logo in the app and popup
 *          public/favicon.png                                    Browser tab icon (web version)
 *          src/assets/lion.jpg                                   Large photo for the tracker's lion panel
 *
 * Steps: crop a square around the lion's head → boost contrast → add a green
 * ring → cut into a circle → resize to each size.
 */
import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

const SOURCE = fromRoot('assets/logo.jpg');

/**
 * The square to crop, as fractions of the photo's size, so it works at any resolution.
 * Tweak these to reframe the logo, then run `npm run icons` again.
 *   centerX / centerY: middle of the crop (0 = left/top edge, 1 = right/bottom edge)
 *   size:              side length as a fraction of the photo's width
 */
const CROP = { centerX: 0.45, centerY: 0.38, size: 0.72 };

const MASTER_SIZE = 512; // round logos are drawn large, then scaled down
const LARGE_WIDTH = 1000; // full photo for the tracker's lion panel (never upscaled)
const RING_COLOR = '#2fbf5b'; // --color-locked
const RING_WIDTH = 26; // at MASTER_SIZE

const OUTPUTS = [
  ...[16, 32, 48, 128].map((size) => ({ size, path: `src/extension/public/icons/icon-${size}.png` })),
  { size: 256, path: 'src/assets/logo.png' },
  { size: 64, path: 'public/favicon.png' },
];

/** Converts the fractional CROP into a pixel box that stays inside the photo. */
function getCropBox(width, height) {
  const side = Math.min(Math.round(CROP.size * width), width, height);
  const clamp = (value, max) => Math.min(Math.max(value, 0), max);
  return {
    left: clamp(Math.round(CROP.centerX * width - side / 2), width - side),
    top: clamp(Math.round(CROP.centerY * height - side / 2), height - side),
    width: side,
    height: side,
  };
}

function svg(content) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${MASTER_SIZE}" height="${MASTER_SIZE}">${content}</svg>`,
  );
}

async function createMaster() {
  const { width, height } = await sharp(SOURCE).metadata();
  const center = MASTER_SIZE / 2;

  const ring = svg(
    `<circle cx="${center}" cy="${center}" r="${center - RING_WIDTH / 2}" fill="none" stroke="${RING_COLOR}" stroke-width="${RING_WIDTH}"/>`,
  );
  const circleMask = svg(`<circle cx="${center}" cy="${center}" r="${center}" fill="#fff"/>`);

  return sharp(SOURCE)
    .extract(getCropBox(width, height))
    .resize(MASTER_SIZE, MASTER_SIZE)
    .normalise() // stretch contrast so the face stays readable when tiny
    .composite([
      { input: ring },
      { input: circleMask, blend: 'dest-in' }, // keep only the pixels inside the circle
    ])
    .png()
    .toBuffer();
}

if (!existsSync(SOURCE)) {
  console.error('Logo photo not found. Save it as assets/logo.jpg, then run `npm run icons` again.');
  process.exit(1);
}

const master = await createMaster();

for (const { size, path } of OUTPUTS) {
  const outputPath = fromRoot(path);
  mkdirSync(dirname(outputPath), { recursive: true });
  await sharp(master).resize(size, size).png().toFile(outputPath);
  console.log(`Created ${path}`);
}

// The lion panel shows the whole photo, so it is only resized and compressed.
const largePath = 'src/assets/lion.jpg';
await sharp(SOURCE)
  .resize({ width: LARGE_WIDTH, withoutEnlargement: true })
  .jpeg({ quality: 86 })
  .toFile(fromRoot(largePath));
console.log(`Created ${largePath}`);
