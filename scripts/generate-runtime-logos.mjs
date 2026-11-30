import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import { Buffer } from "node:buffer";

const destination = "assets/brand/runtime";
await mkdir(destination, { recursive: true });

const circleMask = Buffer.from(
  '<svg width="256" height="256"><circle cx="128" cy="128" r="126" fill="white"/></svg>',
);
const circleRing = Buffer.from(
  '<svg width="256" height="256"><circle cx="128" cy="128" r="123" fill="none" stroke="#147D69" stroke-width="4"/></svg>',
);

const assets = [
  {
    source: "assets/brand/generated/logo_white_background.png",
    output: "logo-square.webp",
    transform: (image) =>
      image.resize(192, 192).webp({ quality: 88, effort: 6 }),
  },
  {
    source: "assets/brand/generated/logo_white_background.png",
    output: "logo-circle.webp",
    transform: (image) =>
      image
        .resize(256, 256)
        .ensureAlpha()
        .composite([
          { input: circleMask, blend: "dest-in" },
          { input: circleRing },
        ])
        .webp({ quality: 90, effort: 6 }),
  },
  {
    source: "assets/media/logo/new/08-header-dark.png",
    output: "wordmark-dark.webp",
    transform: (image) =>
      image.resize({ width: 480 }).webp({ quality: 90, effort: 6 }),
  },
];

for (const asset of assets) {
  const output = `${destination}/${asset.output}`;
  await asset.transform(sharp(asset.source)).toFile(output);
  const [original, optimized] = await Promise.all([
    stat(asset.source),
    stat(output),
  ]);
  console.log(`${output}: ${original.size} → ${optimized.size} bytes`);
}
