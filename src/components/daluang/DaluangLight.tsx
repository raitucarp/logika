import React, { useEffect, useRef } from "react";
import type { DirectionalLight } from "three";
import { DALUANG_LIGHT } from "./palette";
import { CASTS_SHADOW } from "./shadows";
import { ThreeSetup } from "./three-setup";

interface SunLightProps {
  readonly shadowMapSize: number;
}

const SUN_POSITION = [6, 10, 4] as const;
/** The sun outweighs sky and reflections, so forms have a lit side, a shade side and a shadow on the ground. */
const SUN_INTENSITY = 3.4;
/** The shadow camera spans only the scene, 1 to 30 m from the sun: its depth is a fraction of that span, so a bias of
 * -0.0004 is about a centimetre. Over three's default 0.5 to 500 m, the old -0.0012 was 60 cm and lifted every shadow
 * of a scene this small. The normal bias still keeps self-shadowing speckle (acne) out of the banded shade. */
const SHADOW_NEAR = 1;
const SHADOW_FAR = 30;
const SHADOW_BIAS = -0.0004;
const SHADOW_NORMAL_BIAS = 0.06;
const SHADOW_REACH = 9;
const SHADOW_FAR_EDGE = -SHADOW_REACH;
const SKY_ARGUMENTS = [DALUANG_LIGHT.sky, DALUANG_LIGHT.shade, 0.85] as const;
const FILL_POSITION = [-6, 4, -5] as const;
const FILL_INTENSITY = 0.35;

/** The golden sun, the one light that casts shadows. Three sizes its shadow picture only once: at a new map size (a
 * lower graphics quality) it would draw into one corner of the old, larger picture while surfaces read all of it, and
 * every shadow would vanish. So the picture is thrown away whenever the size changes, and three draws a new one. (A
 * sun keyed by the size would be rebuilt instead, but swapping a light mid-compile keeps the scene from ever showing.) */
function SunLight({ shadowMapSize }: SunLightProps) {
  const sun = useRef<DirectionalLight>(null);
  const redrawShadow = () => {
    const shadow = sun.current?.shadow;
    if (shadow) ThreeSetup.redrawShadowMap(shadow);
  };
  useEffect(redrawShadow, [shadowMapSize]);
  return (
    <directionalLight
      ref={sun}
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
      shadow-camera-near={SHADOW_NEAR}
      shadow-camera-far={SHADOW_FAR}
    />
  );
}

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
