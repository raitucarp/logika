import React from "react";
import { MeshWobbleMaterial } from "@react-three/drei";
import * as Scene from "@/components/ui/Scene";
import { useDaluangMaps, type DaluangTexture } from "./useDaluangMaps";

/** The look of a surface; refs belong to the material that draws it, so they are left out. */
type StandardLook = Omit<React.ComponentProps<typeof Scene.StandardMaterial>, "ref">;

interface DaluangSurfaceProps {
  /** Roughness, metalness, sheen and glow from DALUANG_MATERIALS; the texture supplies the colour. */
  readonly look: StandardLook;
  readonly texture: DaluangTexture;
  readonly repeat?: number;
}

interface WindSurfaceProps extends DaluangSurfaceProps {
  /** How far and how fast the surface ripples. */
  readonly wind: { readonly factor: number; readonly speed: number };
}

/** A painted Realisme Daluang surface: colour, carving depth and wear from one texture set. */
export function DaluangSurface({ look, texture, repeat }: DaluangSurfaceProps) {
  const surface = useDaluangMaps(texture, repeat);
  return <Scene.StandardMaterial {...look} {...surface} />;
}

/** The same painted surface, rippling in the wind: cloth, leaves, banners. */
export function DaluangWindSurface({ look, texture, repeat, wind }: WindSurfaceProps) {
  const surface = useDaluangMaps(texture, repeat);
  return <MeshWobbleMaterial {...look} {...surface} {...wind} />;
}
