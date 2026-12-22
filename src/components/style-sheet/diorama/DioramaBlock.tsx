import React, { useMemo } from "react";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import type { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { METRES_PER_TILE, createWorldScaledBox, type BoxSize } from "@/components/daluang/world-scaled-box";
import * as Scene from "@/components/ui/Scene";

export type Place = [number, number, number];

const PLAIN_TILE = 1;

export interface DioramaBlockProps {
  readonly size: BoxSize;
  readonly position: Place;
  readonly rotation?: Place;
  /** Leave it out for a plain block in the look's own colour. */
  readonly texture?: DaluangTexture;
  readonly tint?: string;
  readonly look: (typeof DALUANG_MATERIALS)[keyof typeof DALUANG_MATERIALS];
}

/** One textured box of the diorama, its texture measured in metres of the world so tiles keep one size. */
export function DioramaBlock({ size, position, rotation, texture, tint, look }: DioramaBlockProps) {
  const [width, height, depth] = size;
  const geometry = useMemo(
    () => createWorldScaledBox([width, height, depth], texture ? METRES_PER_TILE[texture] : PLAIN_TILE),
    [width, height, depth, texture]
  );
  const surface = texture ? <DaluangSurface look={look} texture={texture} tint={tint} /> : <DaluangPaint look={look} />;
  return (
    <Scene.Mesh geometry={geometry} position={position} rotation={rotation} {...CASTS_AND_RECEIVES_SHADOW}>
      {surface}
    </Scene.Mesh>
  );
}
