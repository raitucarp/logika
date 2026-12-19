"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildCabinetScene, type CabinetRig } from "./pai-cabinet-scene";
import { stepCabinet, type CabinetView } from "./pai-cabinet-motion";
import { frameCabinet } from "./pai-cabinet-frame";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface PaiCabinet3DProps {
  readonly size: number;
  readonly compartments: number;
  readonly view: CabinetView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: string) => void;
}

const STAGE_H = 440;
const FOV = 40;

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: -0.12 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** Engkong Liong's wall cabinet in 3D: click a drawer (or ask for a code) and it slides out showing its code slip. */
export function PaiCabinet3D({ size, compartments, view, hint, tag, onPick }: PaiCabinet3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<CabinetRig | null>(null);
  const viewRef = useRef<CabinetView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildCabinetScene(scene, root, size, compartments);
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(rigRef.current.drawers, "front"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null),
        onHover: () => undefined,
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // Opening drawers is read from a ref each frame, so it never rebuilds the cabinet.
    [size, compartments]
  );

  const handleFrame = useCallback(({ root, camera }: ThreeStageContext, elapsed: number) => {
    const labelH = frameCabinet(camera, size, STAGE_H);
    if (rigRef.current) rigRef.current.labelH = labelH;
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.05, Math.min(0.3, orbit.rot.x));
    orbit.rot.y = Math.max(-0.6, Math.min(0.6, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepCabinet(rigRef.current, viewRef.current, elapsed);
  }, [size]);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={STAGE_H}
        fov={FOV}
        backgroundColor="#e8d8bd"
        cameraPosition={[0, 1.6, 5.0]}
        lookAt={[0, 1.1, 0]}
        deps={[size, compartments]}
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
