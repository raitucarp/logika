/**
 * Turns each painted colour texture in public/images/tekstur/ into a set a 3D material can use, in
 * public/images/tekstur/peta/:
 *   <name>-ubin.webp    the colour, made to repeat without a visible seam (the original is never overwritten)
 *   <name>-tinggi.webp  height, from brightness: light parts stand up, dark grooves sink
 *   <name>-normal.webp  the slope of that height, as an OpenGL normal map (green points up, as three.js expects)
 *   <name>-kasar.webp   roughness: grooves rougher than worn high points; a material's roughness scales it
 * Run with `node scripts/textures/derive-maps.mjs` after adding or replacing a texture. Name textures to derive
 * only those (`node scripts/textures/derive-maps.mjs pasir-4 aspal-4`); textures are derived one after another so
 * the machine stays responsive.
 */
import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";
import { clamp, endsWith, filter, floor, includes, isEmpty, min, reduce, round } from "lodash-es";

const SOURCE = "public/images/tekstur";
const OUTPUT = "public/images/tekstur/peta";
const SIZE = 1024;
const HALF = SIZE / 2;
const DETAIL_SIZE = 512;
const COLOUR_CHANNELS = 3;
/** How steep the normal map makes the height; higher reads as deeper carving. */
const RELIEF = 6;
/** Roughness of the highest point; grooves reach 1. */
const WORN_ROUGHNESS = 0.72;
const HEIGHT_BLUR = 1.1;

const smoothStep = (low, high, value) => {
  const progress = clamp((value - low) / (high - low), 0, 1);
  return progress * progress * (3 - 2 * progress);
};

/** 1 in the middle of the picture, 0 at its edges, so the edges come from the half-shifted copy. */
const middleWeight = (column, row) =>
  smoothStep(0.15, 0.6, min([column, SIZE - 1 - column, row, SIZE - 1 - row]) / HALF);

const shiftedPixel = (column, row) => ((row + HALF) % SIZE) * SIZE + ((column + HALF) % SIZE);

/** The picture blended with itself shifted by half: the shifted copy's edges meet, so the tile has no seam. */
function makeSeamless(colour) {
  const blendChannel = (_, index) => {
    const pixel = floor(index / COLOUR_CHANNELS);
    const channel = index % COLOUR_CHANNELS;
    const column = pixel % SIZE;
    const row = floor(pixel / SIZE);
    const weight = middleWeight(column, row);
    const shifted = colour[shiftedPixel(column, row) * COLOUR_CHANNELS + channel];
    return round(colour[index] * weight + shifted * (1 - weight));
  };
  return Uint8Array.from({ length: colour.length }, blendChannel);
}

const wrapped = (value) => (value + DETAIL_SIZE) % DETAIL_SIZE;

/** The normal of each pixel from the height of its neighbours, wrapping at the edges like the tile does. */
function deriveNormals(height) {
  const heightAt = (column, row) => height[wrapped(row) * DETAIL_SIZE + wrapped(column)] / 255;
  const normalChannel = (_, index) => {
    const pixel = floor(index / COLOUR_CHANNELS);
    const channel = index % COLOUR_CHANNELS;
    const column = pixel % DETAIL_SIZE;
    const row = floor(pixel / DETAIL_SIZE);
    const slopeAcross = (heightAt(column + 1, row) - heightAt(column - 1, row)) * RELIEF;
    const slopeDown = (heightAt(column, row + 1) - heightAt(column, row - 1)) * RELIEF;
    const length = Math.hypot(slopeAcross, slopeDown, 1);
    const direction = [-slopeAcross / length, slopeDown / length, 1 / length];
    return round((direction[channel] * 0.5 + 0.5) * 255);
  };
  return Uint8Array.from({ length: DETAIL_SIZE * DETAIL_SIZE * COLOUR_CHANNELS }, normalChannel);
}

const roughnessOf = (heightValue) => round((1 - (1 - WORN_ROUGHNESS) * (heightValue / 255)) * 255);
const deriveRoughness = (height) => Uint8Array.from(height, roughnessOf);

const writeWebp = (pixels, size, channels, path, quality) =>
  sharp(pixels, { raw: { width: size, height: size, channels } })
    .webp({ quality })
    .toFile(path);

async function deriveMaps(fileName) {
  const name = fileName.replace(".webp", "");
  const { data: colour } = await sharp(`${SOURCE}/${fileName}`)
    .resize(SIZE, SIZE)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const seamless = makeSeamless(colour);
  const tile = { raw: { width: SIZE, height: SIZE, channels: COLOUR_CHANNELS } };
  const height = await sharp(seamless, tile)
    .resize(DETAIL_SIZE, DETAIL_SIZE)
    .greyscale()
    .blur(HEIGHT_BLUR)
    .normalise()
    .raw()
    .toBuffer();
  await writeWebp(seamless, SIZE, COLOUR_CHANNELS, `${OUTPUT}/${name}-ubin.webp`, 86);
  await writeWebp(height, DETAIL_SIZE, 1, `${OUTPUT}/${name}-tinggi.webp`, 80);
  await writeWebp(deriveNormals(height), DETAIL_SIZE, COLOUR_CHANNELS, `${OUTPUT}/${name}-normal.webp`, 90);
  await writeWebp(deriveRoughness(height), DETAIL_SIZE, 1, `${OUTPUT}/${name}-kasar.webp`, 80);
  return name;
}

const requestedNames = process.argv.slice(2);
const isRequested = (fileName) => isEmpty(requestedNames) || includes(requestedNames, fileName.replace(".webp", ""));
const isTexture = (fileName) => endsWith(fileName, ".webp") && isRequested(fileName);
const deriveAfter = async (previous, fileName) => [...(await previous), await deriveMaps(fileName)];

mkdirSync(OUTPUT, { recursive: true });
const textures = filter(readdirSync(SOURCE), isTexture);
const derived = await reduce(textures, deriveAfter, Promise.resolve([]));
console.log(`${derived.length} tekstur: ${derived.join(", ")}`);
