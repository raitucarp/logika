"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBeachScene, type BeachRig, type BeachSpec } from "./fld-beach-scene";
import { stepBeach, type BeachView } from "./fld-beach-motion";
import { VIEW_DIR, fitBeach } from "./fld-beach-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface FldBeach3DProps {
  readonly spec: BeachSpec;
  readonly view: Omit<BeachView, "hovered">;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (i: number) => void;
}

const STAGE_H = 440;
const FOV = 38;

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The beach of Majene in 3D: the sandeq on its trestles and the thirteen flags of the checklist; hover or click a flag. */
export function FldBeach3D({ spec, view, hint, tag, onPick }: FldBeach3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BeachRig | null>(null);
  const viewRef = useRef(view);
  const hoverRef = useRef<number | null>(null);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  const sig = `${join(spec.codes, ",")}|${join(map(spec.marks), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildBeachScene(scene, root, spec);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.flags, "hit"),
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
    // Verdicts, runs and picks are read from refs each frame; only new flag codes rebuild the beach.
    [spec]
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.12, Math.min(0.22, orbit.rot.x));
    orbit.rot.y = Math.max(-0.45, Math.min(0.45, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepBeach(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitBeach(rig, root, camera, domElement.clientWidth, domElement.clientHeight);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className="space-y-2">
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          height={STAGE_H}
          fov={FOV}
          backgroundColor="#f4e6cb"
          cameraPosition={[0, VIEW_DIR.y * 9, VIEW_DIR.z * 9]}
          lookAt={[0, 0.6, 0]}
          deps={[sig]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover a flag's tag. */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
