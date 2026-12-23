import React, { useRef } from "react";
import { Cone, Cylinder, Sphere } from "@react-three/drei";
import { useFrame, type RootState } from "@react-three/fiber";
import type { Group } from "three";
import { DaluangPaint, DaluangSurface } from "@/components/daluang/DaluangSurface";
import type { StandardLook } from "@/components/daluang/InkMaterial";
import { DALUANG_MATERIALS } from "@/components/daluang/materials";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import { CASTS_AND_RECEIVES_SHADOW, CASTS_SHADOW } from "@/components/daluang/shadows";
import { useStageMotion } from "@/components/daluang/stage-motion";
import type { DaluangTexture } from "@/components/daluang/useDaluangMaps";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { HarbourSetup } from "./harbour-setup";
import { porterPoseAt, type PorterCue } from "./porter-motion";
import { useStyleTrial } from "@/components/daluang/style-trial";

export type CueReader = () => PorterCue | null;
export type ClockReader = () => number;

interface PorterProps {
  readonly spot: Place;
  /** The porter's latest cue, read every frame; without one he only breathes. */
  readonly cueOf?: CueReader;
  /** The clock his cues are timed on; the frame clock when left out. */
  readonly clockOf?: ClockReader;
}

interface ArmProps {
  readonly side: number;
  readonly armRef: React.RefObject<Group | null>;
}

type CylinderArguments = [number, number, number, number];

const paintOf = (color: string): StandardLook => ({ color, roughness: 0.85, metalness: 0 });
const SKIN = paintOf("#9a6744");
/** Lurik, the striped homespun of a working man, read from afar as a warm off-white. */
const SHIRT = paintOf("#d8c7a2");
/** A sarong of soga batik knotted at the hips over indigo trousers. */
const SARONG = paintOf("#8c4a2c");
const TROUSERS = paintOf(DALUANG_COLORS.nila);
const HAT_LOOK = { ...DALUANG_MATERIALS.carvedWood, color: "#c9a66b" };
const HAT_TEXTURE: DaluangTexture = "anyaman-rotan";

const LEG: CylinderArguments = [0.034, 0.03, 0.26, 8];
const SARONG_BAND: CylinderArguments = [0.088, 0.1, 0.13, 12];
const TORSO: CylinderArguments = [0.078, 0.09, 0.2, 12];
const ARM: CylinderArguments = [0.024, 0.02, 0.21, 8];
const HEAD: [number, number, number] = [0.064, 14, 10];
/** A caping: the broad conical hat of rice field and harbour alike. */
const HAT: [number, number, number] = [0.17, 0.085, 18];

const LEFT_LEG: Place = [-0.045, 0.13, 0];
const RIGHT_LEG: Place = [0.045, 0.13, 0];
const SARONG_PLACE: Place = [0, 0.3, 0];
const TORSO_PLACE: Place = [0, 0.44, 0];
const HEAD_PLACE: Place = [0, 0.6, 0];
const HAT_PLACE: Place = [0, 0.675, 0];
const SHOULDER_HEIGHT = 0.52;
const SHOULDER_WIDTH = 0.105;
/** The arm hangs from its shoulder, so its middle sits half an arm below the pivot. */
const ARM_HANG: Place = [0, -0.105, 0];
/** A little larger than life beside the crates, as diorama figures are, so he reads from the camera's distance. */
const FIGURE_SCALE = 1.15;
/** The foundation draws people larger so they read on a phone, but a porter's head stays under the 0.92 m doorway. */
const FOUNDATION_FIGURE_SCALE = 1.2;
const LEFT = -1;
const RIGHT = 1;

const Arm = ({ side, armRef }: ArmProps) => {
  const shoulder: Place = [side * SHOULDER_WIDTH, SHOULDER_HEIGHT, 0];
  return (
    <Scene.Group ref={armRef} position={shoulder}>
      <Cylinder args={ARM} position={ARM_HANG} {...CASTS_SHADOW}>
        <DaluangPaint look={SKIN} />
      </Cylinder>
    </Scene.Group>
  );
};

/**
 * A harbour porter in caping and sarong, built from a few plain forms and drawn without a face, like the figures
 * of a diorama. He breathes at rest and answers what happens near him with a cheer, a wave or a slump.
 */
export const HarbourPorter = ({ spot, cueOf, clockOf }: PorterProps) => {
  const isMoving = useStageMotion();
  const bodyRef = useRef<Group>(null);
  const { hasFoundation } = useStyleTrial();
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);
  const move = ({ clock }: RootState) => {
    const { current: body } = bodyRef;
    const { current: leftArm } = leftArmRef;
    const { current: rightArm } = rightArmRef;
    if (!isMoving || !body || !leftArm || !rightArm) return;
    const now = clockOf ? clockOf() : clock.elapsedTime;
    const pose = porterPoseAt(spot, now, cueOf?.() ?? null);
    HarbourSetup.stand(body, spot, pose.lift, pose.turn, pose.lean);
    HarbourSetup.swing(leftArm, -pose.leftArm);
    HarbourSetup.swing(rightArm, pose.rightArm);
  };
  useFrame(move);
  const figureScale = hasFoundation ? FOUNDATION_FIGURE_SCALE : FIGURE_SCALE;
  return (
    <Scene.Group ref={bodyRef} position={spot} scale={figureScale}>
      <Cylinder args={LEG} position={LEFT_LEG} {...CASTS_SHADOW}>
        <DaluangPaint look={TROUSERS} />
      </Cylinder>
      <Cylinder args={LEG} position={RIGHT_LEG} {...CASTS_SHADOW}>
        <DaluangPaint look={TROUSERS} />
      </Cylinder>
      <Cylinder args={SARONG_BAND} position={SARONG_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangPaint look={SARONG} />
      </Cylinder>
      <Cylinder args={TORSO} position={TORSO_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangPaint look={SHIRT} />
      </Cylinder>
      <Arm side={LEFT} armRef={leftArmRef} />
      <Arm side={RIGHT} armRef={rightArmRef} />
      <Sphere args={HEAD} position={HEAD_PLACE} {...CASTS_SHADOW}>
        <DaluangPaint look={SKIN} />
      </Sphere>
      <Cone args={HAT} position={HAT_PLACE} {...CASTS_AND_RECEIVES_SHADOW}>
        <DaluangSurface look={HAT_LOOK} texture={HAT_TEXTURE} />
      </Cone>
    </Scene.Group>
  );
};
