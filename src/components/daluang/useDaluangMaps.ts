import { useMemo } from "react";
import { forEach, head, isArray, mapValues, values } from "lodash-es";
import { useTexture } from "@react-three/drei";
import type { Texture } from "three";
import type { DaluangVariant } from "./texture-families";
import { TEXTURE_FOLDERS, type TextureDetail } from "./texture-detail";
import { ThreeSetup } from "./three-setup";

/** The first painted textures, one per material, before the variant families. */
export type PaintedTexture =
  | "anyaman-rotan"
  | "atap-ijuk"
  | "bata-terakota"
  | "batik-nila"
  | "batu-andesit"
  | "batu-sungai"
  | "batu-urat-emas"
  | "beton-anyam"
  | "daun-pisang"
  | "kayu-jati-serat"
  | "kayu-jati-ukir"
  | "lambung-sirkuit"
  | "panel-surya-anyam"
  | "papan-kayu-aus"
  | "pasir-pantai"
  | "perunggu-patina"
  | "prada-lak"
  | "seng-bercat"
  | "serat-daluang"
  | "tanah-rumput"
  | "tegel-kunci"
  | "tenun-soga"
  | "terazo-pasar";

/** Every painted texture in public/images/tekstur/, each with tile, normal and roughness maps from derive-maps. */
export type DaluangTexture = PaintedTexture | DaluangVariant;

/** The texture carries the colour; a tinted material would muddy it unless a tint is asked for. */
const UNTINTED = "#ffffff";
const ONCE = 1;

interface TextureSet {
  readonly map: Texture;
  readonly normalMap: Texture;
  readonly roughnessMap: Texture;
}

/** AVIF, a third of the WebP weight; scripts/textures/avif-maps.mjs writes it beside each WebP map. */
const MAP_EXTENSION = "avif";

export const mapPathsOf = (texture: DaluangTexture, detail: TextureDetail = "full") => ({
  map: `${TEXTURE_FOLDERS[detail]}/${texture}-ubin.${MAP_EXTENSION}`,
  normalMap: `${TEXTURE_FOLDERS[detail]}/${texture}-normal.${MAP_EXTENSION}`,
  roughnessMap: `${TEXTURE_FOLDERS[detail]}/${texture}-kasar.${MAP_EXTENSION}`,
});

const wrapAround = (loaded: Texture) => ThreeSetup.repeatEverywhere(loaded);

/**
 * Settings live on the textures themselves: shader materials take no dashed props, so this works for every material.
 * drei hands the loaded set over as an array in the order of its paths (colour first), not as the object.
 */
const prepareSet = (loaded: TextureSet | readonly Texture[]) => {
  const textures = isArray(loaded) ? loaded : values(loaded);
  const colour = head(textures);
  if (colour) ThreeSetup.holdsPaintedColour(colour);
  forEach(textures, wrapAround);
};

/** A copy that repeats on its own, so other surfaces using the same texture keep theirs. */
const repeatedCopy = (repeat: number) => (shared: Texture) => {
  const copy = shared.clone();
  copy.repeat.set(repeat, repeat);
  return copy;
};

/**
 * Material props for one painted texture, repeated `repeat` times across a surface: spread them onto any standard,
 * physical or shader material after its look. The texture carries the colour, so the surface is untinted unless a
 * `tint` is given (to calm or warm a texture in one scene).
 */
export function useDaluangMaps(
  texture: DaluangTexture,
  repeat = ONCE,
  tint = UNTINTED,
  detail: TextureDetail = "full"
) {
  const loaded = useTexture(mapPathsOf(texture, detail), prepareSet);
  const maps = useMemo(() => (repeat === ONCE ? loaded : mapValues(loaded, repeatedCopy(repeat))), [loaded, repeat]);
  return {
    ...maps,
    /* The painted texture also decides where a glowing look glows (prada: the gold, not the lacquer); a look that
       does not glow keeps a black emissive, so it changes nothing there. */
    emissiveMap: maps.map,
    color: tint,
  };
}
