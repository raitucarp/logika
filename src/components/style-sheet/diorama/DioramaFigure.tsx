import React from "react";
import { Capsule, Cone, Cylinder, Sphere } from "@react-three/drei";
import { map } from "lodash-es";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { CASTS_AND_RECEIVES_SHADOW } from "@/components/daluang/shadows";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import * as Scene from "@/components/ui/Scene";
import type { Place } from "./DioramaBlock";

type CylinderArguments = [number, number, number, number];
type CapsuleArguments = [number, number, number, number];

interface Arm {
  readonly place: Place;
  readonly turn: Place;
}

const SKIN_LOOK = { color: "#9a6440", roughness: 0.7 };
const SHIRT_LOOK = { color: "#d9cdb4", roughness: 0.85 };
const HAT_LOOK = { color: "#c9a764", roughness: 0.75 };
const SARONG_LOOK = DALUANG_MATERIALS.wovenCloth;
const SARONG_TEXTURE: DaluangTexture = "batik-nila";

/** Standing just in front of the line, turned to it, reaching up to unpeg the batik. */
const FIGURE_PLACE: Place = [-1.95, 0, 1.9];
const FIGURE_TURN: Place = [0, 0.35, 0];
/** A sarong flaring to the ankles gives the figure a wayang's broad, still base. */
const SARONG_ARGUMENTS: CylinderArguments = [0.19, 0.27, 0.78, 16];
const SARONG_PLACE: Place = [0, 0.39, 0];
const TORSO_ARGUMENTS: CylinderArguments = [0.22, 0.18, 0.46, 14];
const TORSO_PLACE: Place = [0, 1.01, 0];
const HEAD_ARGUMENTS: [number, number, number] = [0.13, 16, 12];
const HEAD_PLACE: Place = [0, 1.38, -0.02];
/** A caping, the broad cone of woven bamboo: the shape that says who this is from any distance. */
const HAT_ARGUMENTS: [number, number, number] = [0.3, 0.17, 20];
const HAT_PLACE: Place = [0, 1.54, -0.02];
/** Raised high, so the hands show above the hat's brim, at the line. */
const ARM_ARGUMENTS: CapsuleArguments = [0.055, 0.6, 4, 8];
const ARMS: readonly Arm[] = [
  { place: [-0.22, 1.62, -0.14], turn: [-0.35, 0, 0.35] },
  { place: [0.22, 1.62, -0.14], turn: [-0.35, 0, -0.35] },
];

const ArmReaching = ({ place, turn }: Arm) => (
  <Capsule args={ARM_ARGUMENTS} position={place} rotation={turn} {...CASTS_AND_RECEIVES_SHADOW}>
    <DaluangPaint look={SKIN_LOOK} />
  </Capsule>
);
const renderArm = (arm: Arm, index: number) => <ArmReaching key={index} {...arm} />;
const ARMS_REACHING = map(ARMS, renderArm);

/** The one person of the diorama, taking the washing in because the shadows have grown long. */
export const DioramaFigure = () => (
  <Scene.Group position={FIGURE_PLACE} rotation={FIGURE_TURN}>
    <Cylinder args={SARONG_ARGUMENTS} position={SARONG_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangSurface look={SARONG_LOOK} texture={SARONG_TEXTURE} />
    </Cylinder>
    <Cylinder args={TORSO_ARGUMENTS} position={TORSO_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={SHIRT_LOOK} />
    </Cylinder>
    <Sphere args={HEAD_ARGUMENTS} position={HEAD_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={SKIN_LOOK} />
    </Sphere>
    <Cone args={HAT_ARGUMENTS} position={HAT_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
      <DaluangPaint look={HAT_LOOK} />
    </Cone>
    {ARMS_REACHING}
  </Scene.Group>
);
