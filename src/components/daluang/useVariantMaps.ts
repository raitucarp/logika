import { useMemo } from "react";
import { head, map, size } from "lodash-es";
import { useTexture } from "@react-three/drei";
import type { DataArrayTexture } from "three";
import { LayerStack } from "./layer-stack";
import { TEXTURE_FAMILIES, variantsOf, type ScatteredFamily } from "./texture-families";
import type { TextureDetail } from "./texture-detail";
import { mapPathsOf, useDaluangMaps, type DaluangTexture } from "./useDaluangMaps";

/** Only reached if a family lost all its variants; every family in the catalogue has at least one. */
const SAFE_TEXTURE: DaluangTexture = "serat-daluang";
const TURNS = 1;
const KEEPS_DIRECTION = 0;

interface Stacks {
  readonly colours: DataArrayTexture;
  readonly normals: DataArrayTexture;
  readonly roughness: DataArrayTexture;
}

/** A type, not an interface, so it fits the indexed uniform map the shader material expects. */
export type VariantUniforms = {
  daluangVariantColours: { value: DataArrayTexture };
  daluangVariantNormals: { value: DataArrayTexture };
  daluangVariantRoughness: { value: DataArrayTexture };
  daluangVariantCount: { value: number };
  daluangVariantTurn: { value: number };
};

const colourPathOf = (detail: TextureDetail) => (texture: DaluangTexture) => mapPathsOf(texture, detail).map;
const normalPathOf = (detail: TextureDetail) => (texture: DaluangTexture) => mapPathsOf(texture, detail).normalMap;
const roughnessPathOf = (detail: TextureDetail) => (texture: DaluangTexture) =>
  mapPathsOf(texture, detail).roughnessMap;

/**
 * Every variant of a family, stacked for the scattering shader, plus the first variant's own maps: three needs one
 * ordinary map of each kind on the material to switch its colour, normal and roughness code on, and its repeat
 * decides how large a tile is. The scattering shader then reads the stacks in their place. The stacks are shared
 * by every surface of the family and stay for the visit, as loaded textures do.
 */
export function useVariantMaps(
  family: ScatteredFamily,
  repeat?: number,
  tint?: string,
  detail: TextureDetail = "full"
) {
  const variants = useMemo(() => variantsOf(family), [family]);
  const surface = useDaluangMaps(head(variants) ?? SAFE_TEXTURE, repeat, tint, detail);
  const colours = useTexture(map(variants, colourPathOf(detail)));
  const normals = useTexture(map(variants, normalPathOf(detail)));
  const roughness = useTexture(map(variants, roughnessPathOf(detail)));
  const stacks: Stacks = useMemo(
    () => ({
      colours: LayerStack.colour(colours),
      normals: LayerStack.plain(normals),
      roughness: LayerStack.plain(roughness),
    }),
    [colours, normals, roughness]
  );
  const turn = TEXTURE_FAMILIES[family].scatter === "turn" ? TURNS : KEEPS_DIRECTION;
  const uniforms: VariantUniforms = useMemo(
    () => ({
      daluangVariantColours: { value: stacks.colours },
      daluangVariantNormals: { value: stacks.normals },
      daluangVariantRoughness: { value: stacks.roughness },
      daluangVariantCount: { value: size(variants) },
      daluangVariantTurn: { value: turn },
    }),
    [stacks, variants, turn]
  );
  return { surface, uniforms };
}
