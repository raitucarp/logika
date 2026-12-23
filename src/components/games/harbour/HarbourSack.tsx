import React from "react";
import { Torus } from "@react-three/drei";
import { map } from "lodash-es";
import { LatheGeometry, Vector2 } from "three";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import type { StandardLook } from "@/components/daluang/InkMaterial";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";

type Outline = readonly [number, number];

interface SackProps {
  readonly place: Place;
  /** Which sack of the row: each leans and turns a little differently. */
  readonly index: number;
}

const { wovenCloth } = DALUANG_MATERIALS;
const SACK_TEXTURE: DaluangTexture = "anyaman-1";
const ROPE: StandardLook = { color: "#6b4a2a", roughness: 1, metalness: 0 };

/**
 * Half the outline of a full gunny sack, from the middle of its floor up to the tuft: a heavy belly, shoulders that
 * slump in toward a neck drawn tight by the rope, and the cloth above the knot flaring open.
 */
const OUTLINE: readonly Outline[] = [
  [0, 0],
  [0.55, 0.015],
  [0.86, 0.11],
  [1, 0.3],
  [0.97, 0.52],
  [0.84, 0.68],
  [0.6, 0.8],
  [0.34, 0.88],
  [0.2, 0.92],
  [0.2, 0.96],
  [0.3, 1.01],
  [0.4, 1.06],
  [0.3, 1.08],
  [0, 1.05],
];
const toPoint = ([radius, height]: Outline) => new Vector2(radius, height);
const SACK_SHAPE = new LatheGeometry(map(OUTLINE, toPoint), 20);

/** A sack about half a metre tall, a little flatter front to back, as a full sack settles. */
const SACK_SCALE: Place = [0.21, 0.48, 0.18];
const NECK_HEIGHT = 0.94 * 0.48;
const TIE_ARGUMENTS: [number, number, number, number] = [0.046, 0.013, 6, 18];
const TIE_PLACE: Place = [0, NECK_HEIGHT, 0];
const TIE_TURN: Place = [Math.PI / 2, 0, 0.12];

/** Sacks lean on one another: a small tilt and turn for each, repeating every few sacks. */
const turnOf = (index: number): Place => [((index % 2) - 0.5) * 0.1, index * 1.1, ((index % 3) - 1) * 0.07];

/** A gunny sack of spice, tied at the neck with rope. */
export const GunnySack = ({ place, index }: SackProps) => {
  const turn = turnOf(index);
  return (
    <Scene.Group position={place} rotation={turn}>
      <Scene.Mesh geometry={SACK_SHAPE} scale={SACK_SCALE} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangSurface look={wovenCloth} texture={SACK_TEXTURE} />
      </Scene.Mesh>
      <Torus args={TIE_ARGUMENTS} position={TIE_PLACE} rotation={TIE_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangPaint look={ROPE} />
      </Torus>
    </Scene.Group>
  );
};
