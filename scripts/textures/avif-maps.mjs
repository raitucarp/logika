/**
 * Writes an AVIF copy beside every map a browser loads, at about a third of the WebP weight with no change the ink
 * can show:
 *   public/images/tekstur/peta/<name>-ubin|normal|kasar.avif         and the paper fibre's height map
 *   public/images/tekstur/peta-kecil/<name>-ubin|normal|kasar.avif
 * The WebP maps are never touched. Normal maps keep more quality: a coarse normal map bands the light across a
 * surface. Run with `node scripts/textures/avif-maps.mjs` after derive-maps and shrink-maps; files are encoded one
 * after another so the machine stays responsive.
 */
import { readdirSync } from "node:fs";
import sharp from "sharp";
import { endsWith, filter, flatMap, reduce, some } from "lodash-es";

const FOLDERS = ["public/images/tekstur/peta", "public/images/tekstur/peta-kecil"];
/** Only the maps a browser loads; other height maps stay on this machine. */
const LOADED_MAPS = ["-ubin.webp", "-normal.webp", "-kasar.webp", "serat-daluang-tinggi.webp"];
const NORMAL_SUFFIX = "-normal.webp";
const QUALITY = 50;
const NORMAL_QUALITY = 70;
/** How hard the encoder searches; higher is barely smaller and much slower. */
const EFFORT = 4;

const endingOf = (fileName) => (suffix) => endsWith(fileName, suffix);
const isLoaded = (fileName) => some(LOADED_MAPS, endingOf(fileName));
const mapsIn = (folder) => {
  const pathIn = (fileName) => `${folder}/${fileName}`;
  return filter(readdirSync(folder), isLoaded).map(pathIn);
};

async function encode(path) {
  const quality = endsWith(path, NORMAL_SUFFIX) ? NORMAL_QUALITY : QUALITY;
  await sharp(path)
    .avif({ quality, effort: EFFORT })
    .toFile(path.replace(/\.webp$/, ".avif"));
}

const encodeAfter = async (previous, path) => {
  await previous;
  await encode(path);
};

sharp.concurrency(1);
const maps = flatMap(FOLDERS, mapsIn);
await reduce(maps, encodeAfter, Promise.resolve());
console.log(`${maps.length} maps written as AVIF`);
