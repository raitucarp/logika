import React, { useEffect, useMemo } from "react";
import { Billboard, Plane } from "@react-three/drei";
import { useFrame, type RootState } from "@react-three/fiber";
import { CURL_HEIGHT, CURL_WIDTH, createCurlSmoke } from "./curl-smoke";
import { useNightFade } from "./night-fade";
import { useStageMotion } from "./stage-motion";
import { ThreeSetup } from "./three-setup";

type Position = readonly [number, number, number];

interface CurlSmokeProps {
  /** The chimney's mouth, where the scroll of smoke stands. */
  readonly mouth: Position;
}

/** Steps a second is cut into: the smoke moves as a page redrawn, not as film. */
const STEPS_PER_SECOND = 10;
/** When the scene must hold still, it holds the pose it has this many seconds in. */
const STILL_SECONDS = 3;
const PLANE_SIZE: [number, number] = [CURL_WIDTH, CURL_HEIGHT];
/** The picture stands on its foot, lifted half its height, and shifted so its lean has room on the right. */
const PLANE_LIFT: Position = [CURL_WIDTH * 0.25, CURL_HEIGHT / 2, 0];

/** Fondasi: smoke as a carved cloud scroll, always facing the viewer; see curl-smoke.ts. */
export function CurlSmoke({ mouth }: CurlSmokeProps) {
  const material = useMemo(() => createCurlSmoke(), []);
  const isMoving = useStageMotion();
  const night = useNightFade();
  const release = () => () => material.dispose();
  useEffect(release, [material]);
  const step = ({ clock }: RootState) => {
    const seconds = isMoving ? clock.elapsedTime : STILL_SECONDS;
    ThreeSetup.setUniform(material.uniforms.steppedTime, Math.floor(seconds * STEPS_PER_SECOND) / STEPS_PER_SECOND);
    ThreeSetup.setUniform(material.uniforms.nightAmount, night.current ?? 0);
  };
  useFrame(step);
  return (
    <Billboard position={mouth}>
      <Plane args={PLANE_SIZE} position={PLANE_LIFT} material={material} />
    </Billboard>
  );
}
