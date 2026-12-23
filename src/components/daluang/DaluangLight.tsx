import React, { useEffect, useRef } from "react";
import type { DirectionalLight } from "three";
import { FOUNDATION_UNIFORM, SHADOW_INK_UNIFORM, SUN_DIRECTION_UNIFORM } from "./foundation";
import { TEXTURE_LINES_UNIFORM, TEXTURE_MATERIAL_UNIFORM } from "./foundation-glaze";
import { NILA_SHADE_UNIFORM } from "./nila-shade";
import { DALUANG_LIGHT } from "./palette";
import { CASTS_SHADOW } from "./shadows";
import { SHADOW_INKS } from "./silhouette";
import { SilhouetteSun } from "./SilhouetteSun";
import { useStyleTrial } from "./style-trial";
import { ThreeSetup } from "./three-setup";

interface SunLightProps {
  readonly shadowMapSize: number;
}

interface MoodLightProps extends SunLightProps {
  readonly mood: SunMood;
}

interface StrengthProps {
  readonly intensity: number;
}

interface SunMood {
  readonly position: readonly [number, number, number];
  readonly color: string;
  readonly intensity: number;
  readonly sky: number;
  readonly bounce: number;
}

/** The sun outweighs sky and reflections, so forms have a lit side, a shade side and a shadow on the ground. */
const NOON: SunMood = { position: [6, 10, 4], color: DALUANG_LIGHT.sun, intensity: 3.4, sky: 0.85, bounce: 0.35 };
/** Cahaya cerita: a low sun (17°) behind the house throws long shadows to the viewer; less sky reads as evening. */
const LATE_AFTERNOON: SunMood = { position: [8, 3.2, -6], color: "#ffb36b", intensity: 4.4, sky: 0.5, bounce: 0.2 };
/** Fondasi: a sun 37° up, behind right, whose shadows tell the hour; light nila under buildings (silhouette.ts). */
const FOUNDATION_SUN: SunMood = { position: [7, 7.5, -6], color: "#fff0d8", intensity: 3.6, sky: 0.6, bounce: 0.25 };
/** The shadow camera spans only the scene, 1 to 30 m from the sun: its depth is a fraction of that span, so a bias of
 * -0.0004 is about a centimetre. Over three's default 0.5 to 500 m, the old -0.0012 was 60 cm and lifted every shadow
 * of a scene this small. The normal bias still keeps self-shadowing speckle (acne) out of the banded shade. */
const SHADOW_NEAR = 1;
const SHADOW_FAR = 30;
const SHADOW_BIAS = -0.0004;
const SHADOW_NORMAL_BIAS = 0.06;
const SHADOW_REACH = 9;
const SHADOW_FAR_EDGE = -SHADOW_REACH;
const FILL_POSITION = [-6, 4, -5] as const;

/** The golden sun, the one light that casts shadows. Three sizes its shadow picture only once: at a new map size (a
 * lower graphics quality) it would draw into one corner of the old, larger picture while surfaces read all of it, and
 * every shadow would vanish. So the picture is thrown away whenever the size changes, and three draws a new one. (A
 * sun keyed by the size would be rebuilt instead, but swapping a light mid-compile keeps the scene from ever showing.) */
function SunLight({ shadowMapSize, mood }: MoodLightProps) {
  const sun = useRef<DirectionalLight>(null);
  const redrawShadow = () => {
    const shadow = sun.current?.shadow;
    if (shadow) ThreeSetup.redrawShadowMap(shadow);
  };
  useEffect(redrawShadow, [shadowMapSize]);
  return (
    <directionalLight
      ref={sun}
      position={mood.position}
      color={mood.color}
      intensity={mood.intensity}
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
const SkyLight = ({ intensity }: StrengthProps) => {
  const skyArguments: [string, string, number] = [DALUANG_LIGHT.sky, DALUANG_LIGHT.shade, intensity];
  return <hemisphereLight args={skyArguments} />;
};

/** A warm bounce from the far side, so the shaded side of a form still reads. */
const BounceLight = ({ intensity }: StrengthProps) => (
  <directionalLight position={FILL_POSITION} color={DALUANG_LIGHT.bounce} intensity={intensity} />
);

const washNoNila = () => ThreeSetup.setUniform(NILA_SHADE_UNIFORM, 0);
const laySoftFoundation = () => ThreeSetup.setUniform(FOUNDATION_UNIFORM, 0);

/** Every Realisme Daluang scene's light: golden sun, paper sky, indigo shade, warm bounce; trials may change each. */
export function DaluangLight({ shadowMapSize }: SunLightProps) {
  const { hasStoryLight, hasNilaShade, hasBlackShadow, hasFoundation, hasTextureMaterial, hasTextureLines } =
    useStyleTrial();
  const switchNilaShade = () => {
    ThreeSetup.setUniform(NILA_SHADE_UNIFORM, Number(hasNilaShade));
    return washNoNila;
  };
  useEffect(switchNilaShade, [hasNilaShade]);
  const storyMood = hasStoryLight ? LATE_AFTERNOON : NOON;
  const mood = hasFoundation ? FOUNDATION_SUN : storyMood;
  const [sunX, sunY, sunZ] = mood.position;
  const switchFoundation = () => {
    ThreeSetup.setUniform(FOUNDATION_UNIFORM, Number(hasFoundation));
    const blackOrMixed = hasBlackShadow ? SHADOW_INKS.black : SHADOW_INKS.mixed;
    ThreeSetup.setUniform(SHADOW_INK_UNIFORM, hasNilaShade ? SHADOW_INKS.nila : blackOrMixed);
    ThreeSetup.pointAt(SUN_DIRECTION_UNIFORM, sunX, sunY, sunZ);
    ThreeSetup.setUniform(TEXTURE_MATERIAL_UNIFORM, Number(hasTextureMaterial));
    ThreeSetup.setUniform(TEXTURE_LINES_UNIFORM, Number(hasTextureLines));
    return laySoftFoundation;
  };
  useEffect(switchFoundation, [
    hasFoundation,
    hasNilaShade,
    hasBlackShadow,
    hasTextureMaterial,
    hasTextureLines,
    sunX,
    sunY,
    sunZ,
  ]);
  /* Only the mixed shadows need to tell silhouettes apart; nila or black everywhere need no second sun. */
  const isMixedShadow = hasFoundation && !hasNilaShade && !hasBlackShadow;
  const silhouetteSun = isMixedShadow ? (
    <SilhouetteSun
      position={mood.position}
      shadowMapSize={shadowMapSize}
      reach={SHADOW_REACH}
      near={SHADOW_NEAR}
      far={SHADOW_FAR}
      bias={SHADOW_BIAS}
      normalBias={SHADOW_NORMAL_BIAS}
    />
  ) : null;
  return (
    <>
      <SunLight shadowMapSize={shadowMapSize} mood={mood} />
      {silhouetteSun}
      <SkyLight intensity={mood.sky} />
      <BounceLight intensity={mood.bounce} />
    </>
  );
}
