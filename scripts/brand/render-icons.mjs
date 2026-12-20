/**
 * Renders the site's brand mark (scripts/brand/logo-mark.svg — the same
 * gradient tile + two overlapping sets as the header logo) into every icon
 * file the site serves. Run with `node scripts/brand/render-icons.mjs`.
 */
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import sharp from "sharp";

const SOURCE = new URL("./logo-mark.svg", import.meta.url);
const svg = readFileSync(SOURCE);
/** Maskable variant: full-bleed square tile, mark shrunk into the 80% safe zone. */
const maskableSvg = Buffer.from(
  svg
    .toString()
    .replace('rx="15"', 'rx="0"')
    .replace(
      /(<circle[\s\S]*<\/circle>|<circle[^>]*\/>\s*<circle[^>]*\/>)/,
      '<g transform="translate(32 32) scale(0.78) translate(-32 -32)">$1</g>'
    )
);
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

const renderIconImage = async (size) => ({ size, data: await png(size) });
const iconImages = await Promise.all(iconSizes.map(renderIconImage));
writeFileSync("src/app/favicon.ico", icon(iconImages));
copyFileSync(SOURCE, "src/app/icon.svg");
writeFileSync("src/app/apple-icon.png", await png(180));
writeFileSync("public/icons/icon-192.png", await png(192));
writeFileSync("public/icons/icon-512.png", await png(512));
writeFileSync("public/icons/icon-maskable-512.png", await png(512, maskableSvg));
console.log("icons written");
