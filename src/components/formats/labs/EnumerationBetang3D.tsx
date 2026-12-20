"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, toPairs } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBetangScene, type BetangRig } from "./enumeration-betang-scene";
import { stepBetang, type BetangHover, type BetangView } from "./enumeration-betang-motion";
import { createBetangCamera, frameBetang } from "./enumeration-betang-camera";
import type { BetangRun, BetangStop } from "./enumeration-betang-path";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface EnumerationBetang3DProps {
  readonly doorMin: number;
  readonly doorMax: number;
  readonly run: BetangRun;
  readonly badges: Record<string, string>;
  readonly view: BetangView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (x: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const ENUMERATION_BETANG_3D_STAGE = {
  height: 400,
  fieldOfView: 40,
  backgroundColor: "#d9ddd0",
  cameraPosition: [0.9, 1.6, 3.3],
  lookAt: [0.9, 0.48, -0.15],
} as const;

const describeStop = ({ turn, x }: BetangStop) => `${turn}>${x}`;
const joinBadgeEntry = (badgeEntry: [string, string]) => join(badgeEntry, "=");
const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null);

/** The endless longhouse on the Kahayan: Tingang runs the roll call door by door (the camera follows him); hover a door to light it, click it to ask for its turn. */
export function EnumerationBetang3D({
  doorMin,
  doorMax,
  run,
  badges,
  view,
  hint,
  tag,
  onPick,
}: EnumerationBetang3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BetangRig | null>(null);
  const cameraRef = useRef(createBetangCamera());
  const hoverRef = useRef<BetangHover>({ door: null });
  const viewRef = useRef<BetangView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const signature = `${doorMin}:${doorMax}|${join(map(run.stops, describeStop), ",")}|${run.isRunOff}|${join(
    map(toPairs(badges), joinBadgeEntry),
    ","
  )}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildBetangScene(scene, camera, root, doorMin, doorMax, run, badges);
      const onHover = (key: number | null) => {
        hoverRef.current.door = key;
      };
      const onPickForOnPick = (key: number) => onPickRef.current(key);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.doors, "hit"),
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
    // A new calling order rebuilds the house with its own badges; starting or resetting a run is read from a ref.
    [doorMin, doorMax, run, badges]
  );

  const handleFrame = useCallback(
    ({ camera }: ThreeStageContext, elapsed: number) => {
      const rig = rigRef.current;
      stepBetang(rig, viewRef.current, hoverRef.current, elapsed);
      if (!rig) return;
      rig.sizeMist(camera);
      frameBetang(camera, cameraRef.current, orbitRef.current, rig.runner.position.x, doorMin, doorMax);
    },
    [doorMin, doorMax]
  );
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...ENUMERATION_BETANG_3D_STAGE}
        dependencies={[signature]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
