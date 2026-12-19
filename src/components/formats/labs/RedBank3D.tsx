"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBankScene, type BankRig } from "./red-bank-scene";
import { stepBank, type BankView } from "./red-bank-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface RedBank3DProps {
  readonly view: BankView;
  readonly labels: string[];
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (n: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.05, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The Kapuas bank at night: the numbered log cannons fire each row of the list over the river; Kak Ros records on the far bank. */
export function RedBank3D({ view, labels, hint, tag, onPick }: RedBank3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BankRig | null>(null);
  const viewRef = useRef<BankView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const { rows, diagBits } = view;
  const sig = `${join(map(rows, (r) => join(r, "")), "|")}#${join(diagBits, "")}#${join(labels, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildBankScene(scene, root, rows, diagBits, labels);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.cannons, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null),
        onHover: () => undefined,
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // A new list rebuilds the board; volleys and records are read from a ref each frame.
    [rows, diagBits, labels]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.05, Math.min(0.4, orbit.rot.x));
    orbit.rot.y = Math.max(-0.7, Math.min(0.7, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepBank(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={420}
        fov={42}
        backgroundColor="#0d1630"
        cameraPosition={[0, 2.1, 5.6]}
        lookAt={[0, 0.6, -0.7]}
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
