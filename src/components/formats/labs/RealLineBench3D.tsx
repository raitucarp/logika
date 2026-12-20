"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBenchScene } from "./real-line-bench-scene";
import { type BenchRig, type BenchSpecification } from "./real-line-bench-panel";
import { VIEW_DIRECTION, fitBench, stepBench } from "./real-line-bench-motion";
import type { BenchKey } from "./real-line-bench-props";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface RealLineBench3DProps {
  readonly specification: BenchSpecification;
  readonly picked: BenchKey | null;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: BenchKey) => void;
}

const STAGE_HEIGHT = 440;
const FIELD_OF_VIEW = 38;

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const REAL_LINE_BENCH_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: FIELD_OF_VIEW,
  backgroundColor: "#f3e6cc",
  cameraPosition: [0, VIEW_DIRECTION.y * 8, VIEW_DIRECTION.z * 8],
  lookAt: [0, 0, 0],
} as const;

const readKey = ({ userData }: THREE.Object3D) => {
  const { key = null }: { key?: BenchKey | null } = userData;
  return key;
};

/** The carpenters' bench in 3D: drag to turn it a little, hover to light a part, click to read what it measures. */
export function RealLineBench3D({ specification, picked, hint, tag, onPick }: RealLineBench3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BenchRig | null>(null);
  const pickedRef = useRef(picked);
  const hoverRef = useRef<BenchKey | null>(null);
  const onPickRef = useRef(onPick);
  const setPickedRefCurrent = () => {
    pickedRef.current = picked;
  };
  useEffect(setPickedRefCurrent, [picked]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);
  const signature = `${specification.floorSide}|${specification.panelSide}|${specification.denominator}|${specification.tags.floor}|${specification.tags.low}|${specification.tags.high}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildBenchScene(scene, root, specification);
      const onHover = (key: BenchKey | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: BenchKey) => onPickRef.current(key);
      const detach = attachOrbitPick<BenchKey>({
        canvasElement,
        camera,
        targets: rigRef.current.targets,
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
        hoverRef.current = null;
      };
    },
    // Hover and picks are read from refs each frame; only a new floor or ruler rebuilds the bench.
    [specification]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.12, Math.min(0.3, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.5, Math.min(0.5, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepBench(rig, { hovered: hoverRef.current, picked: pickedRef.current }, elapsed);
    if (rig) fitBench(rig, root, camera, canvasElement.clientWidth, canvasElement.clientHeight);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...REAL_LINE_BENCH_3D_STAGE}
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
