"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBenchScene, type BenchRig, type BenchSpec } from "./rat-bench-scene";
import { stepBench, type BenchView } from "./rat-bench-motion";
import { VIEW_DIR, fitBench } from "./rat-bench-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface RatBench3DProps {
  readonly spec: BenchSpec;
  readonly view: Omit<BenchView, "hovered">;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (i: number) => void;
}

const STAGE_H = 440;
const FOV = 40;

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** Nek Saniah's bench in 3D: glasses of tea, coloured by their ratio, glide onto one tray per class; hover or click a glass. */
export function RatBench3D({ spec, view, hint, tag, onPick }: RatBench3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BenchRig | null>(null);
  const viewRef = useRef(view);
  const hoverRef = useRef<number | null>(null);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  const sig = `${join(map(spec.glasses, ({ a, b }) => `${a}:${b}`), ",")}|${join(spec.glassTags, ",")}|${join(spec.trayTags, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildBenchScene(scene, root, spec);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.glasses, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null),
        onHover: (key) => { hoverRef.current = key; },
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
        hoverRef.current = null;
      };
    },
    // Grouping and picking are read from refs each frame; only a new order of glasses rebuilds the bench.
    [spec]
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.15, Math.min(0.2, orbit.rot.x));
    orbit.rot.y = Math.max(-0.5, Math.min(0.5, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepBench(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitBench(rig, root, camera, domElement.clientWidth, domElement.clientHeight);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className="space-y-2">
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          height={STAGE_H}
          fov={FOV}
          backgroundColor="#f3ead4"
          cameraPosition={[0, VIEW_DIR.y * 8, VIEW_DIR.z * 8]}
          lookAt={[0, 0, 0]}
          deps={[sig]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover the tray tags at its front edge. */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
