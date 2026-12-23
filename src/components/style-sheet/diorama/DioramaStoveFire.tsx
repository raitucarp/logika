import React from "react";
import { Box } from "@react-three/drei";
import { DaluangPaint } from "@/components/daluang/DaluangSurface";
import { DALUANG_COLORS } from "@/components/daluang/palette";
import { useStyleTrial } from "@/components/daluang/style-trial";
import type { Place } from "./DioramaBlock";

/** The fire in the stove's mouth: embers that glow soga and oker, the second warm light of the evening yard. */
const EMBER_SIZE: Place = [0.24, 0.14, 0.02];
const EMBER_PLACE: Place = [0, 0.15, 0.255];
const EMBER_LOOK = { color: DALUANG_COLORS.soga, emissive: DALUANG_COLORS.gold, emissiveIntensity: 0.9 };
const FIRE_LIGHT_PLACE: Place = [0, 0.2, 0.55];
const FIRE_LIGHT_COLOR = "#e0a050";
const FIRE_LIGHT_INTENSITY = 0.8;
/** The fire's pool is small: the ground at the stove's foot and the foot of its smoke. */
const FIRE_LIGHT_REACH = 1.9;
/** Marks the light a fire, so the night pool round it is tinted soga (see NightInk). */
const FIRE_USER_DATA = { fire: true };

const Fire = () => (
  <>
    <Box args={EMBER_SIZE} position={EMBER_PLACE}>
      <DaluangPaint look={EMBER_LOOK} />
    </Box>
    <pointLight
      position={FIRE_LIGHT_PLACE}
      color={FIRE_LIGHT_COLOR}
      intensity={FIRE_LIGHT_INTENSITY}
      distance={FIRE_LIGHT_REACH}
      userData={FIRE_USER_DATA}
    />
  </>
);
const FIRE = <Fire />;

/** Fondasi only: the embers and the fire's light at the stove's mouth; the old look tells the fire by its smoke. */
export function DioramaStoveFire() {
  const { hasFoundation } = useStyleTrial();
  return hasFoundation ? FIRE : null;
}
