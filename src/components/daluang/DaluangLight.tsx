import React from "react";
import { DALUANG_LIGHT } from "./palette";
import { CASTS_SHADOW } from "./shadows";

interface SunLightProps {
  readonly shadowMapSize: number;
}

const SUN_POSITION = [6, 10, 4] as const;
const SUN_INTENSITY = 2.3;
const SHADOW_BIAS = -0.0004;
const SHADOW_NORMAL_BIAS = 0.02;
const SHADOW_REACH = 9;
const SHADOW_FAR_EDGE = -SHADOW_REACH;
const SKY_ARGUMENTS = [DALUANG_LIGHT.sky, DALUANG_LIGHT.shade, 1.5] as const;
const FILL_POSITION = [-6, 4, -5] as const;
const FILL_INTENSITY = 0.35;

/** The golden sun, the one light that casts shadows. */
const SunLight = ({ shadowMapSize }: SunLightProps) => (
  <directionalLight
    position={SUN_POSITION}
    color={DALUANG_LIGHT.sun}
    intensity={SUN_INTENSITY}
    {...CASTS_SHADOW}
    shadow-mapSize-width={shadowMapSize}
    shadow-mapSize-height={shadowMapSize}
    shadow-bias={SHADOW_BIAS}
    shadow-normalBias={SHADOW_NORMAL_BIAS}
    shadow-camera-left={SHADOW_FAR_EDGE}
    shadow-camera-right={SHADOW_REACH}
    shadow-camera-top={SHADOW_REACH}
    shadow-camera-bottom={SHADOW_FAR_EDGE}
  />
);

/** Paper sky above, indigo below: shadows lean blue instead of turning grey or black. */
const SkyLight = () => <hemisphereLight args={SKY_ARGUMENTS} />;

/** A warm bounce from the far side, so the shaded side of a form still reads. */
const BounceLight = () => (
  <directionalLight position={FILL_POSITION} color={DALUANG_LIGHT.bounce} intensity={FILL_INTENSITY} />
);

/** The lighting of every Realisme Daluang scene: golden sun, paper sky with indigo shade, and a warm bounce. */
export const DaluangLight = ({ shadowMapSize }: SunLightProps) => (
  <>
    <SunLight shadowMapSize={shadowMapSize} />
    <SkyLight />
    <BounceLight />
  </>
);
