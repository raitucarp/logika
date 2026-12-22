/**
 * Renders the site's brand mark, "therefore" (∴) in three drops of ink, into every icon file the site serves:
 * scripts/brand/logo-mark.svg for every size, logo-mark-16.svg (redrawn for the pixel grid) for the 16 px favicon,
 * and logo-mark-maskable.svg for the maskable app icon. Run with `node scripts/brand/render-icons.mjs`.
 */
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import sharp from "sharp";

const SOURCE = new URL("./logo-mark.svg", import.meta.url);
const svg = readFileSync(SOURCE);
const smallSvg = readFileSync(new URL("./logo-mark-16.svg", import.meta.url));
const maskableSvg = readFileSync(new URL("./logo-mark-maskable.svg", import.meta.url));
const png = (size, source = svg) =>
  sharp(source, { density: 72 * Math.ceil(size / 64) * 2 })
    .resize(size, size)
    .png()
    .toBuffer();

const accumulateOffsets = (accumulator, image) => [
  ...accumulator,
  accumulator[accumulator.length - 1] + image.data.length,
];
const readImageData = (image) => image.data;

/** Minimal ICO container holding PNG-encoded images (supported by all modern browsers). */
function icon(images) {
  const headerSize = 6 + images.length * 16;
  const offsets = images.reduce(accumulateOffsets, [headerSize]);
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const createEntry = ({ size, data }, index) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offsets[index], 12);
    return entry;
  };
  const entries = images.map(createEntry);
  return Buffer.concat([header, ...entries, ...images.map(readImageData)]);
}

const iconSizes = [16, 32, 48];

const renderIconImage = async (size) => ({ size, data: await png(size, size === 16 ? smallSvg : svg) });
const iconImages = await Promise.all(iconSizes.map(renderIconImage));
writeFileSync("src/app/favicon.ico", icon(iconImages));
copyFileSync(SOURCE, "src/app/icon.svg");
// iOS rounds the corners itself: transparent corners would show black, so the full-bleed drawing is used.
writeFileSync("src/app/apple-icon.png", await png(180, maskableSvg));
writeFileSync("public/icons/icon-192.png", await png(192));
writeFileSync("public/icons/icon-512.png", await png(512));
writeFileSync("public/icons/icon-maskable-512.png", await png(512, maskableSvg));
console.log("icons written");
