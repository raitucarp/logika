import { floor, has, replace } from "lodash-es";
import { BoxGeometry, BufferAttribute } from "three";
import { TEXTURE_FAMILIES, isFamily } from "./texture-families";
import type { DaluangTexture, PaintedTexture } from "./useDaluangMaps";

export type BoxSize = [number, number, number];

/** How many metres of the world one copy of each painted texture covers, so a tile is a tile on every wall. */
export const METRES_PER_TILE: Readonly<Record<PaintedTexture, number>> = {
  "anyaman-rotan": 1,
  "atap-ijuk": 1.6,
  "bata-terakota": 1.6,
  "batik-nila": 1,
  "batu-andesit": 2,
  "batu-sungai": 1.5,
  "batu-urat-emas": 2,
  "beton-anyam": 2,
  "daun-pisang": 1,
  "kayu-jati-serat": 1.2,
  "kayu-jati-ukir": 1,
  "lambung-sirkuit": 2,
  "panel-surya-anyam": 1.5,
  "papan-kayu-aus": 1.6,
  "pasir-pantai": 2.5,
  "perunggu-patina": 1,
  "prada-lak": 0.8,
  "seng-bercat": 1.8,
  "serat-daluang": 1,
  "tanah-rumput": 2.5,
  "tegel-kunci": 2,
  "tenun-soga": 0.8,
  "terazo-pasar": 1.5,
};

const VARIANT_NUMBER = /-\d+$/;
const ONE_METRE = 1;

const isPainted = (texture: DaluangTexture): texture is PaintedTexture => has(METRES_PER_TILE, texture);

/** The metres one copy covers, for a first painted texture or a variant (which shares its family's scale). */
export function metresPerTileOf(texture: DaluangTexture): number {
  if (isPainted(texture)) return METRES_PER_TILE[texture];
  const family = replace(texture, VARIANT_NUMBER, "");
  return isFamily(family) ? TEXTURE_FAMILIES[family].metresPerTile : ONE_METRE;
}

const CORNERS_PER_FACE = 4;
const COORDINATE_PARTS = 2;

/**
 * A box whose texture coordinates are measured in tiles of the world instead of stretched over each face. Three's
 * box faces come in the order +x, -x, +y, -y, +z, -z: the x faces span depth and height, the y faces width and
 * depth, the z faces width and height.
 */
export function createWorldScaledBox([width, height, depth]: BoxSize, metresPerTile: number): BoxGeometry {
  const geometry = new BoxGeometry(width, height, depth);
  const faceSpans: readonly (readonly [number, number])[] = [
    [depth, height],
    [depth, height],
    [width, depth],
    [width, depth],
    [width, height],
    [width, height],
  ];
  const original = geometry.getAttribute("uv").array;
  const scaledPart = (value: number, index: number) => {
    const face = floor(index / (CORNERS_PER_FACE * COORDINATE_PARTS));
    return (value * faceSpans[face][index % COORDINATE_PARTS]) / metresPerTile;
  };
  geometry.setAttribute("uv", new BufferAttribute(Float32Array.from(original, scaledPart), COORDINATE_PARTS));
  return geometry;
}
