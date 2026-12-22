import { createContext, useContext } from "react";
import TEXTURE_COLOURS from "./texture-colours.json";

/**
 * How sharp the painted textures of a stage are. A light copy of every map (scripts/textures/shrink-maps.mjs) loads
 * in seconds even on a slow connection; only the strongest quality then fetches the full maps behind it.
 */
export type TextureDetail = "full" | "small";

export const TEXTURE_FOLDERS: Readonly<Record<TextureDetail, string>> = {
  full: "/images/tekstur/peta",
  small: "/images/tekstur/peta-kecil",
};

export const TextureDetailContext = createContext<TextureDetail>("small");

export const useTextureDetail = () => useContext(TextureDetailContext);

const AVERAGE_COLOURS: Readonly<Record<string, string>> = TEXTURE_COLOURS;

/** A texture's average colour, painted on its surface while the texture itself is still on the way. */
export const averageColourOf = (texture: string): string | undefined => AVERAGE_COLOURS[texture];
