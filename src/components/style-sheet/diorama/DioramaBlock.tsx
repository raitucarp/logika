import React, { useMemo } from "react";
import { DaluangPaint, DaluangScatteredSurface, DaluangSurface } from "@/components/daluang/DaluangSurface";
import type { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import { TEXTURE_FAMILIES, type ScatteredFamily } from "@/components/daluang/texture-families";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import { createWorldScaledBox, metresPerTileOf, type BoxSize } from "@/components/daluang/world-scaled-box";
import * as Scene from "@/components/ui/Scene";

export type Place = [number, number, number];

const PLAIN_TILE = 1;

interface BlockSurfaceProps {
  readonly look: (typeof DALUANG_MATERIALS)[keyof typeof DALUANG_MATERIALS];
  /** Leave both texture and family out for a plain block in the look's own colour. */
  readonly texture?: DaluangTexture;
  /** A family scatters its variants over the block instead of repeating one texture; it wins over a texture. */
  readonly family?: ScatteredFamily;
  readonly tint?: string;
}

export interface DioramaBlockProps extends BlockSurfaceProps {
  readonly size: BoxSize;
  readonly position: Place;
  readonly rotation?: Place;
}

function metresPerTileFor(texture?: DaluangTexture, family?: ScatteredFamily): number {
  if (family) return TEXTURE_FAMILIES[family].metresPerTile;
  if (texture) return metresPerTileOf(texture);
  return PLAIN_TILE;
}

function BlockSurface({ look, texture, family, tint }: BlockSurfaceProps) {
  if (family) return <DaluangScatteredSurface look={look} family={family} tint={tint} />;
  if (texture) return <DaluangSurface look={look} texture={texture} tint={tint} />;
  return <DaluangPaint look={look} />;
}

/** One textured box of the diorama, its texture measured in metres of the world so tiles keep one size. */
export function DioramaBlock({ size, position, rotation, texture, family, tint, look }: DioramaBlockProps) {
  const [width, height, depth] = size;
  const geometry = useMemo(
    () => createWorldScaledBox([width, height, depth], metresPerTileFor(texture, family)),
    [width, height, depth, texture, family]
  );
  return (
    <Scene.Mesh geometry={geometry} position={position} rotation={rotation} {...CASTS_AND_RECEIVES_SHADOW}>
      <BlockSurface look={look} texture={texture} family={family} tint={tint} />
    </Scene.Mesh>
  );
}
