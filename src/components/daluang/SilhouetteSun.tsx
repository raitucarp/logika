import React, { useEffect, useRef } from "react";
import type { DirectionalLight } from "three";
import { CASTS_SHADOW } from "./shadows";
import { SILHOUETTE_LAYER, SILHOUETTE_SHADOW_INTENSITY } from "./silhouette";
import { ThreeSetup } from "./three-setup";

type Position = readonly [number, number, number];

interface SilhouetteSunProps {
  readonly position: Position;
  readonly shadowMapSize: number;
  /** The shadow camera's span, as the real sun's: half its width in metres, and its depth. */
  readonly reach: number;
  readonly near: number;
  readonly far: number;
  readonly bias: number;
  readonly normalBias: number;
}

const NO_LIGHT = 0;

interface ShadowSpanProps {
  readonly sunRef: React.RefObject<DirectionalLight | null>;
  readonly position: Position;
  readonly shadowMapSize: number;
  readonly reach: number;
  readonly near: number;
  readonly far: number;
  readonly bias: number;
  readonly normalBias: number;
}

/** The light itself: dark, casting a shadow from the same place as the sun. */
function DarkSun({ sunRef, position, shadowMapSize, reach, near, far, bias, normalBias }: ShadowSpanProps) {
  const edge = -reach;
  return (
    <directionalLight
      ref={sunRef}
      position={position}
      intensity={NO_LIGHT}
      {...CASTS_SHADOW}
      shadow-intensity={SILHOUETTE_SHADOW_INTENSITY}
      shadow-mapSize-width={shadowMapSize}
      shadow-mapSize-height={shadowMapSize}
      shadow-bias={bias}
      shadow-normalBias={normalBias}
      shadow-camera-left={edge}
      shadow-camera-right={reach}
      shadow-camera-top={reach}
      shadow-camera-bottom={edge}
      shadow-camera-near={near}
      shadow-camera-far={far}
    />
  );
}

/** A second sun beside the real one, giving no light: its shadow sees only silhouette casters (see silhouette.ts). */
export function SilhouetteSun(props: SilhouetteSunProps) {
  const { shadowMapSize } = props;
  const sun = useRef<DirectionalLight>(null);
  const seeOnlyCasters = () => {
    const shadow = sun.current?.shadow;
    if (shadow) ThreeSetup.seeOnlySilhouettes(shadow, SILHOUETTE_LAYER);
  };
  useEffect(seeOnlyCasters, [shadowMapSize]);
  return <DarkSun sunRef={sun} {...props} />;
}
