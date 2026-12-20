import type { SurfaceTextureSet } from "./types";

/** A texture set without its roughness: the colour and the relief, for a surface of one even sheen. */
export const grainOf = ({ map, bumpMap }: SurfaceTextureSet) => ({ map, bumpMap });
