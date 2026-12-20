"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBenchScene, type BenchRig, type BenchSpecification } from "./rational-bench-scene";
import { stepBench, type BenchView } from "./rational-bench-motion";
import { VIEW_DIRECTION, fitBench } from "./rational-bench-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";
import type { RationalPair } from "./rational-math";

interface RationalBench3DProps {
  readonly specification: BenchSpecification;
  readonly view: Omit<BenchView, "hovered">;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (index: number) => void;
}

const STAGE_HEIGHT = 440;
const FIELD_OF_VIEW = 40;

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const RATIONAL_BENCH_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: FIELD_OF_VIEW,
  backgroundColor: "#f3ead4",
  cameraPosition: [0, VIEW_DIRECTION.y * 8, VIEW_DIRECTION.z * 8],
  lookAt: [0, 0, 0],
} as const;

const writeGlassRatio = ({ numerator, denominator }: RationalPair) => `${numerator}:${denominator}`;
const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null);

/** Nek Saniah's bench in 3D: glasses of tea, coloured by their ratio, glide onto one tray per class; hover or click a glass. */
export function RationalBench3D({ specification, view, hint, tag, onPick }: RationalBench3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BenchRig | null>(null);
  const viewRef = useRef(view);
  const hoverRef = useRef<number | null>(null);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);
  const signature = `${join(
    map(specification.glasses, writeGlassRatio),
    ","
  )}|${join(specification.glassTags, ",")}|${join(specification.trayTags, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildBenchScene(scene, root, specification);
      const onHover = (key: number | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: number) => onPickRef.current(key);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.glasses, "hit"),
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
    // Grouping and picking are read from refs each frame; only a new order of glasses rebuilds the bench.
    [specification]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.15, Math.min(0.2, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.5, Math.min(0.5, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepBench(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitBench(rig, root, camera, canvasElement.clientWidth, canvasElement.clientHeight);
  }, []);
  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          {...RATIONAL_BENCH_3D_STAGE}
          dependencies={[signature]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover the tray tags at its front edge. */}
      <div className={LAB_LOOKS.spreadRow}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
