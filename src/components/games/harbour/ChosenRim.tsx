import React, { useRef } from "react";
import { Box, Torus } from "@react-three/drei";
import { map } from "lodash-es";
import type { Group } from "three";
import { DaluangPaint } from "@/components/daluang/DaluangSurface";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";
import * as Scene from "@/components/ui/Scene";
import { useRimPulse } from "./crate-glow";
import { GAME_CRATE } from "./crate-motion";

const LID = GAME_CRATE.height / 2;
/** A ring of gold leaf under the chosen crate, so it reads even where its tag is hidden. */
const RING_ARGUMENTS: [number, number, number, number] = [0.44, 0.024, 8, 44];
const RING_PLACE: Place = [0, -LID - 0.01, 0];
const RING_TURN: Place = [Math.PI / 2, 0, 0];
const RING_LOOK = {
  color: DALUANG_COLORS.gold,
  emissive: DALUANG_COLORS.gold,
  emissiveIntensity: 0.6,
  roughness: 0.4,
  metalness: 0,
};

interface RimBar {
  readonly size: [number, number, number];
  readonly place: Place;
}

const RIM = GAME_CRATE.width + 0.05;
const RIM_THICKNESS = 0.045;
/** A gilded rim round the chosen crate's mouth, so the choice shows on the crate itself. */
const RIM_BARS: readonly RimBar[] = [
  { size: [RIM, RIM_THICKNESS, RIM_THICKNESS], place: [0, LID, RIM / 2] },
  { size: [RIM, RIM_THICKNESS, RIM_THICKNESS], place: [0, LID, -RIM / 2] },
  { size: [RIM_THICKNESS, RIM_THICKNESS, RIM], place: [RIM / 2, LID, 0] },
  { size: [RIM_THICKNESS, RIM_THICKNESS, RIM], place: [-RIM / 2, LID, 0] },
];
const renderRimBar = ({ size, place }: RimBar, index: number) => (
  <Box key={index} args={size} position={place}>
    <DaluangPaint look={RING_LOOK} />
  </Box>
);
const RIM_PIECES = map(RIM_BARS, renderRimBar);

/** A ring of gold leaf under the chosen crate and a gilded rim round its mouth, pulsing softly: the choice shows on
 * the crate itself, with no tag needed. */
export const ChosenRim = () => {
  const rim = useRef<Group>(null);
  useRimPulse(rim);
  return (
    <Scene.Group ref={rim}>
      <Torus args={RING_ARGUMENTS} position={RING_PLACE} rotation={RING_TURN}>
        <DaluangPaint look={RING_LOOK} />
      </Torus>
      {RIM_PIECES}
    </Scene.Group>
  );
};
