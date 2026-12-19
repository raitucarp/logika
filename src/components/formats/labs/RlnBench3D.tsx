"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBenchScene, type BenchRig, type BenchSpec } from "./rln-bench-scene";
import { VIEW_DIR, fitBench, stepBench } from "./rln-bench-motion";
import type { BenchKey } from "./rln-bench-props";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface RlnBench3DProps {
  readonly spec: BenchSpec;
  readonly picked: BenchKey | null;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: BenchKey) => void;
}

const STAGE_H = 440;
const FOV = 38;

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The carpenters' bench in 3D: drag to turn it a little, hover to light a part, click to read what it measures. */
export function RlnBench3D({ spec, picked, hint, tag, onPick }: RlnBench3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BenchRig | null>(null);
  const pickedRef = useRef(picked);
  const hoverRef = useRef<BenchKey | null>(null);
  const onPickRef = useRef(onPick);
  useEffect(() => { pickedRef.current = picked; }, [picked]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  const sig = `${spec.m}|${spec.n}|${spec.d}|${spec.tags.floor}|${spec.tags.lo}|${spec.tags.hi}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildBenchScene(scene, root, spec);
      const detach = attachOrbitPick<BenchKey>({
        domElement,
        camera,
        targets: rigRef.current.targets,
        state: orbitRef.current,
        readKey: ({ userData }: THREE.Object3D) => {
          const { key = null }: { key?: BenchKey | null } = userData;
          return key;
        },
        onHover: (key) => { hoverRef.current = key; },
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
        hoverRef.current = null;
      };
    },
    // Hover and picks are read from refs each frame; only a new floor or ruler rebuilds the bench.
    [spec]
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.12, Math.min(0.3, orbit.rot.x));
    orbit.rot.y = Math.max(-0.5, Math.min(0.5, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepBench(rig, { hovered: hoverRef.current, picked: pickedRef.current }, elapsed);
    if (rig) fitBench(rig, root, camera, domElement.clientWidth, domElement.clientHeight);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={STAGE_H}
        fov={FOV}
        backgroundColor="#f3e6cc"
        cameraPosition={[0, VIEW_DIR.y * 8, VIEW_DIR.z * 8]}
        lookAt={[0, 0, 0]}
        deps={[sig]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
