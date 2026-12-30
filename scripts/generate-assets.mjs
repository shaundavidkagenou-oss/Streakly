// Generates the brand raster assets referenced across the app and by Android.
//  - public/images/streakly-icon.png      (512x512 full-bleed, emblem inside maskable safe zone)
//  - public/images/streakly-icon-192.png  (192x192 maskable)
//  - public/images/apple-touch-icon.png   (180x180)
//  - public/images/sds-logo.png           (512x512 transparent, safe for circular crop)
//  - public/images/sds-logo-dark.png      (512x512 transparent, dark-theme tuning)
//
// Usage: node scripts/generate-assets.mjs
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const BRAND_BG = "#0a1418";

/* Emblem paths, authored once and reused for every asset/size. */
const EMBLEM = `
  <path d="M256 74c-40 46-98 98-98 168 0 58 42 100 98 100s98-42 98-100c0-70-58-122-98-168z" fill="url(#flame)"/>
  <path d="M256 172c-20 25-46 52-46 88 0 31 20 52 46 52s46-21 46-52c0-36-26-63-46-88z" fill="#06130f" fill-opacity="0.62"/>
  <path d="M256 226c-9 12-19 24-19 39 0 14 9 24 19 24s19-10 19-24c0-15-10-27-19-39z" fill="#49f0c7" fill-opacity="0.92"/>
`;

const DEFS = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#101c22"/>
      <stop offset="0.55" stop-color="#0a1418"/>
      <stop offset="1" stop-color="#04100d"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.62">
      <stop offset="0" stop-color="#22d3a6" stop-opacity="0.36"/>
      <stop offset="1" stop-color="#22d3a6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="flame" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="#49f0c7"/>
      <stop offset="0.5" stop-color="#22d3a6"/>
      <stop offset="1" stop-color="#0c9a83"/>
    </linearGradient>
  </defs>
`;

/* Emblem artwork is authored in a 512 box and is 268y tall, centred at y=208.
   Map the 512 box so the emblem's visual centre (256, 208) lands on the target
   centre and its 268px height occupies `emblemRatio` of the output canvas. */
const emblemTransform = (canvas, emblemRatio) => {
  const scale = (canvas * emblemRatio) / 268;
  const tx = canvas / 2 - 256 * scale;
  const ty = canvas / 2 - 208 * scale;
  return `translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${scale.toFixed(5)})`;
};

/** Full-bleed opaque square icon (maskable / adaptive / launcher). */
export const iconSvg = ({ size, emblemRatio = 0.62, background = true }) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${DEFS}
  ${background ? `<rect width="${size}" height="${size}" fill="url(#bg)"/><rect width="${size}" height="${size}" fill="url(#glow)"/>` : ""}
  <g transform="${emblemTransform(size, emblemRatio)}">${EMBLEM}</g>
</svg>`;

/** Android adaptive-icon foreground: transparent 432x432, emblem inside 66% safe zone. */
export const foregroundSvg = (size = 432) => iconSvg({ size, emblemRatio: 0.58, background: false });

/* --- SHAUN DAVID STUDIOS emblem: transparent, fits any circular crop --- */
const sdsLogo = ({ dark }) => {
  const ring = dark ? "#2ef0c2" : "#0f9f8a";
  const ring2 = dark ? "#0f9f8a" : "#076d5f";
  const accent = dark ? "#7ef0d1" : "#0b8d7a";
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="ring" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="${ring}"/>
      <stop offset="1" stop-color="${ring2}"/>
    </linearGradient>
  </defs>
  <polygon points="256,58 424,155 424,357 256,454 88,357 88,155" fill="none" stroke="url(#ring)" stroke-width="26" stroke-linejoin="round"/>
  <path d="M256 140l28 88 88 28-88 28-28 88-28-88-88-28 88-28z" fill="url(#ring)"/>
  <circle cx="256" cy="256" r="26" fill="${accent}"/>
  <circle cx="256" cy="256" r="10" fill="#04120f" fill-opacity="0.55"/>
</svg>`;
};

async function main() {
  const OUT = path.resolve("public/images");
  await mkdir(OUT, { recursive: true });

  for (const [name, size] of [
    ["streakly-icon.png", 512],
    ["streakly-icon-192.png", 192],
    ["apple-touch-icon.png", 180],
  ]) {
    await sharp(Buffer.from(iconSvg({ size })))
      .flatten({ background: BRAND_BG })
      .png({ compressionLevel: 9 })
      .toFile(path.join(OUT, name));
  }

  for (const [name, dark] of [
    ["sds-logo.png", false],
    ["sds-logo-dark.png", true],
  ]) {
    await sharp(Buffer.from(sdsLogo({ dark })))
      .png({ compressionLevel: 9 })
      .toFile(path.join(OUT, name));
  }

  console.log("Generated brand assets in", OUT);
}

// fileURLToPath keeps this correct on Windows (URL pathnames start with "/C:/…").
const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
