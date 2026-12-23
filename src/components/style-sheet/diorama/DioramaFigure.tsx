import React from "react";
import { Capsule, Cone, Sphere } from "@react-three/drei";
import { map } from "lodash-es";
import { LatheGeometry, Vector2 } from "three";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import * as Scene from "@/components/ui/Scene";
import type { Place } from "./DioramaBlock";
import { useStyleTrial } from "@/components/daluang/style-trial";

/** A point of a turned outline: how far from the middle, at what height. */
type OutlinePoint = readonly [number, number];
type CapsuleArguments = [number, number, number, number];

interface Arm {
  readonly place: Place;
  readonly turn: Place;
}

const SKIN_LOOK = { color: "#9a6440", roughness: 0.7 };
/** Nila-dark, so the figure stands as one clear shape on the pale yard instead of melting into it. */
const SHIRT_LOOK = { color: "#3a4560", roughness: 0.85 };
const HAT_LOOK = { color: "#c9a764", roughness: 0.75 };
const SARONG_LOOK = DALUANG_MATERIALS.wovenCloth;
const SARONG_TEXTURE: DaluangTexture = "batik-nila";

/** Standing just in front of the line, turned to it, reaching up to unpeg the batik. */
const FIGURE_PLACE: Place = [-1.95, 0, 1.9];
const FOUNDATION_FIGURE_SCALE = 1.3;
const FIGURE_TURN: Place = [0, 0.35, 0];
/** Turned outlines, so the body reads as one drawn shape rather than stacked tubes. */
const OUTLINE_SEGMENTS = 20;
const toPoint = ([across, height]: OutlinePoint) => new Vector2(across, height);
const turnOutline = (outline: readonly OutlinePoint[]) => new LatheGeometry(map(outline, toPoint), OUTLINE_SEGMENTS);
/** A sarong flaring at the ankles and gathered at the waist gives the figure a wayang's broad, still base. */
const SARONG_GEOMETRY = turnOutline([
  [0, 0],
  [0.28, 0],
  [0.25, 0.12],
  [0.2, 0.46],
  [0.215, 0.66],
  [0.17, 0.8],
  [0, 0.8],
]);
/** A loose shirt: narrow at the waist, broad across the shoulders, sloping in to the neck. */
const SHIRT_GEOMETRY = turnOutline([
  [0, 0.76],
  [0.18, 0.76],
  [0.19, 0.92],
  [0.25, 1.12],
  [0.19, 1.2],
  [0.06, 1.26],
  [0, 1.26],
]);
const HEAD_ARGUMENTS: [number, number, number] = [0.13, 16, 12];
const HEAD_PLACE: Place = [0, 1.38, -0.02];
/** A caping, the broad cone of woven bamboo: the shape that says who this is from any distance. */
const HAT_ARGUMENTS: [number, number, number] = [0.33, 0.14, 24];
const HAT_PLACE: Place = [0, 1.56, -0.06];
/** Tipped back, as when looking up at the line, so the face shows under the brim. */
const HAT_TURN: Place = [-0.35, 0, 0];
/** Raised high and wide, from the shoulders past the hat's brim, so both arms read clearly reaching for the line. */
const ARM_ARGUMENTS: CapsuleArguments = [0.05, 0.72, 4, 8];
const ARMS: readonly Arm[] = [
  { place: [-0.46, 1.47, -0.12], turn: [-0.3, 0, 0.62] },
  { place: [0.46, 1.47, -0.12], turn: [-0.3, 0, -0.62] },
];

const ArmReaching = ({ place, turn }: Arm) => (
  <Capsule args={ARM_ARGUMENTS} position={place} rotation={turn} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangPaint look={SKIN_LOOK} />
  </Capsule>
);
const renderArm = (arm: Arm, index: number) => <ArmReaching key={index} {...arm} />;
const ARMS_REACHING = map(ARMS, renderArm);

/** The one person of the diorama, taking the washing in because the shadows have grown long. */
export function DioramaFigure() {
  const { hasFoundation } = useStyleTrial();
  /* The foundation draws people larger, as a drawn page does, so they read on a phone; the hat stays under the door. */
  const scale = hasFoundation ? FOUNDATION_FIGURE_SCALE : 1;
  return (
    <Scene.Group position={FIGURE_PLACE} rotation={FIGURE_TURN} scale={scale}>
      <Scene.Mesh geometry={SARONG_GEOMETRY} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangSurface look={SARONG_LOOK} texture={SARONG_TEXTURE} />
      </Scene.Mesh>
      <Scene.Mesh geometry={SHIRT_GEOMETRY} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangPaint look={SHIRT_LOOK} />
      </Scene.Mesh>
      <Sphere args={HEAD_ARGUMENTS} position={HEAD_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangPaint look={SKIN_LOOK} />
      </Sphere>
      <Cone args={HAT_ARGUMENTS} position={HAT_PLACE} rotation={HAT_TURN} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangPaint look={HAT_LOOK} />
      </Cone>
      {ARMS_REACHING}
    </Scene.Group>
  );
}
