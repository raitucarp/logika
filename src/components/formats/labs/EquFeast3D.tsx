"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildFeastScene, type FeastRig, type FeastSpec } from "./equ-feast-scene";
import { stepFeast, type FeastView } from "./equ-feast-motion";
import { VIEW_DIR, fitFeast } from "./equ-feast-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface EquFeast3DProps {
  readonly spec: FeastSpec;
  readonly view: Omit<FeastView, "hovered">;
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

/** The begibung in 3D: diners round two dulang, Inaq Sinah laying one plate by each; hover or click a diner. */
export function EquFeast3D({ spec, view, hint, tag, onPick }: EquFeast3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<FeastRig | null>(null);
  const viewRef = useRef(view);
  const hoverRef = useRef<number | null>(null);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  const sig = `${spec.isEndless}|${spec.diners}|${spec.plates}|${join(spec.before, ",")}|${join(spec.after, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildFeastScene(scene, root, spec);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.diners, "hit"),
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
    // Laying plates and picking are read from refs each frame; only a new seating rebuilds the feast.
    [spec]
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.12, Math.min(0.3, orbit.rot.x));
    orbit.rot.y = Math.max(-0.6, Math.min(0.6, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepFeast(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitFeast(rig, root, camera, domElement.clientWidth, domElement.clientHeight);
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
