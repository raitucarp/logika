import React from "react";
import { map } from "lodash-es";
import { DaluangPaint } from "@/components/daluang/DaluangSurface";
import { CASTS_SHADOW } from "@/components/daluang/shadows";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { goodModelOf } from "./good-catalogue";
import type { GoodPart } from "./good-geometry";

interface GoodProps {
  /** The good's id as the game data writes it: pala, cengkih, 6 … */
  readonly item: string;
  readonly place: Place;
  /** Metres across. */
  readonly size: number;
  readonly turn?: number;
}

const renderPart = ({ geometry, look }: GoodPart, index: number) => (
  <Scene.Mesh key={index} geometry={geometry} {...CASTS_SHADOW}>
    <DaluangPaint look={look} />
  </Scene.Mesh>
);

/**
 * One good, modelled so it reads without a word: a nutmeg in its red mace, a clove nail, a quill of cinnamon. Painted
 * with the plain ink paint every scene already has, so showing a new good never compiles a new program.
 */
export const Good = ({ item, place, size, turn = 0 }: GoodProps) => {
  const { parts } = goodModelOf(item);
  const drawn = map(parts, renderPart);
  const facing: Place = [0, turn, 0];
  return (
    <Scene.Group position={place} rotation={facing} scale={size}>
      {drawn}
    </Scene.Group>
  );
};
