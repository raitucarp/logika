"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { find, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildHallScene, type HallRig, type HallWords } from "./int-hall-scene";
import { HOVER_GROW, stepHall, type HallView } from "./int-hall-motion";
import { fitHall } from "./int-hall-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";

interface IntHall3DProps {
  readonly max: number;
  readonly words: HallWords;
  readonly view: HallView;
  readonly hint: string;
  readonly onPick: (balance: number) => void;
}

const STAGE_H = 440;
/** Warm daylight behind the hall, light enough for the light theme. */
const BACKDROP = "#efe3c8";

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const INT_HALL3_D_STAGE = { height: STAGE_H, fov: 40, backgroundColor: BACKDROP, cameraPosition: [0, 5, 5], lookAt: [0, 0, 0] } as const;

/** The auction hall in 3D: hover a box to light it, click it to list its slips; drag to turn the hall a little. */
export function IntHall3D({ max, words, view, hint, onPick }: IntHall3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<HallRig | null>(null);
  const hoverRef = useRef<number | null>(null);
  const viewRef = useRef<HallView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildHallScene(scene, root, max, words);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.boxes, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { balance } }: THREE.Object3D) => (typeof balance === "number" ? balance : null),
        onHover: (key) => {
          hoverRef.current = key;
        },
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // New words or a new range rebuild the hall; the slips and the clicked box are read from a ref each frame.
    [max, words],
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.12, Math.min(0.22, orbit.rot.x));
    orbit.rot.y = Math.max(-0.4, Math.min(0.4, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepHall(rig, viewRef.current, hoverRef.current, elapsed);
    if (!rig) return;
    fitHall(rig, root, camera, domElement.clientWidth, domElement.clientHeight);
    const lit = find(rig.boxes, ({ d }) => d === hoverRef.current || d === viewRef.current.picked);
    if (lit) lit.tag.scale.multiplyScalar(HOVER_GROW);
  }, []);

  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas {...INT_HALL3_D_STAGE} deps={[max, words]} onSetup={handleSetup} onFrame={handleFrame} />
      </div>
      {/* The caption sits under the stage, so it never covers a tag on it. */}
      <span className={lab.stageCaption()}>{hint}</span>
    </div>
  );
}
