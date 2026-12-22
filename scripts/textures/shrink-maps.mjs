/**
 * Makes a light copy of every map a 3D material loads, so a scene can show within seconds on a slow connection:
 *   public/images/tekstur/peta-kecil/<name>-ubin|normal|kasar.webp   the same maps at SMALL_SIDE pixels
 *   src/components/daluang/texture-colours.json                     each texture's average colour, painted on a
 *                                                                    surface while even its light copy is on the way
 * The full maps in public/images/tekstur/peta/ are never touched. Run with
 * `node scripts/textures/shrink-maps.mjs` after derive-maps; files are shrunk one after another so the machine
 * stays responsive.
 */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { endsWith, filter, fromPairs, padStart, reduce, round, some } from "lodash-es";

const SOURCE = "public/images/tekstur/peta";
const OUTPUT = "public/images/tekstur/peta-kecil";
const COLOURS = "src/components/daluang/texture-colours.json";
const SMALL_SIDE = 256;
const QUALITY = 80;
/** Only the maps a browser loads; height maps stay on this machine. */
const LOADED_MAPS = ["-ubin.webp", "-normal.webp", "-kasar.webp"];
const COLOUR_SUFFIX = "-ubin.webp";

const endingOf = (fileName) => (suffix) => endsWith(fileName, suffix);
const isLoaded = (fileName) => some(LOADED_MAPS, endingOf(fileName));
const hexOf = (channel) => padStart(round(channel).toString(16), 2, "0");

async function shrink(fileName) {
  await sharp(`${SOURCE}/${fileName}`)
    .resize(SMALL_SIDE, SMALL_SIDE, { fit: "fill" })
    .webp({ quality: QUALITY })
    .toFile(`${OUTPUT}/${fileName}`);
  if (!endsWith(fileName, COLOUR_SUFFIX)) return [];
  const { channels } = await sharp(`${SOURCE}/${fileName}`).stats();
  const [red, green, blue] = channels;
  return [[fileName.slice(0, -COLOUR_SUFFIX.length), `#${hexOf(red.mean)}${hexOf(green.mean)}${hexOf(blue.mean)}`]];
}

const shrinkAfter = async (previous, fileName) => [...(await previous), ...(await shrink(fileName))];

mkdirSync(OUTPUT, { recursive: true });
const maps = filter(readdirSync(SOURCE), isLoaded);
const colours = await reduce(maps, shrinkAfter, Promise.resolve([]));
writeFileSync(COLOURS, `${JSON.stringify(fromPairs(colours), null, 2)}\n`);
console.log(`${maps.length} maps shrunk to ${SMALL_SIDE} px, ${colours.length} average colours`);
