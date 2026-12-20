"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { find, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildHallScene } from "./integer-hall-scene";
import { type HallRig, type HallWords } from "./integer-hall-scene-types";
import { HOVER_GROW, stepHall, type HallView } from "./integer-hall-motion";
import { fitHall } from "./integer-hall-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import type { HallBoxRig } from "./integer-hall-scene-types";

interface IntegerHall3DProps {
  readonly max: number;
  readonly words: HallWords;
  readonly view: HallView;
  readonly hint: string;
  readonly onPick: (balance: number) => void;
}

const STAGE_HEIGHT = 440;
/** Warm daylight behind the hall, light enough for the light theme. */
const BACKDROP = "#efe3c8";

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const INTEGER_HALL_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: 40,
  backgroundColor: BACKDROP,
  cameraPosition: [0, 5, 5],
  lookAt: [0, 0, 0],
} as const;

const readKey = ({ userData: { balance } }: THREE.Object3D) => (typeof balance === "number" ? balance : null);

/** The auction hall in 3D: hover a box to light it, click it to list its slips; drag to turn the hall a little. */
export function IntegerHall3D({ max, words, view, hint, onPick }: IntegerHall3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<HallRig | null>(null);
  const hoverRef = useRef<number | null>(null);
  const viewRef = useRef<HallView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildHallScene(scene, root, max, words);
      const onHover = (key: number | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: number) => onPickRef.current(key);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.boxes, "hit"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // New words or a new range rebuild the hall; the slips and the clicked box are read from a ref each frame.
    [max, words]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.12, Math.min(0.22, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.4, Math.min(0.4, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepHall(rig, viewRef.current, hoverRef.current, elapsed);
    if (!rig) return;
    fitHall(rig, root, camera, canvasElement.clientWidth, canvasElement.clientHeight);
    const isBalanceOfCurrentOrBalanceOfPicked = ({ balance }: HallBoxRig) =>
      balance === hoverRef.current || balance === viewRef.current.picked;
    const lit = find(rig.boxes, isBalanceOfCurrentOrBalanceOfPicked);
    if (lit) lit.tag.scale.multiplyScalar(HOVER_GROW);
  }, []);

  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          {...INTEGER_HALL_3D_STAGE}
          dependencies={[max, words]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* The caption sits under the stage, so it never covers a tag on it. */}
      <span className={lab.stageCaption()}>{hint}</span>
    </div>
  );
}
