"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, noop } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBankScene } from "./red-bank-scene";
import { type BankRig } from "./red-bank-scene-types";
import { stepBank, type BankView } from "./red-bank-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";
import type { Bit } from "./red-math";

interface RedBank3DProps {
  readonly view: BankView;
  readonly labels: string[];
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (cannonNumber: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.05, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const RED_BANK_3D_STAGE = {
  height: 420,
  fieldOfView: 42,
  backgroundColor: "#0d1630",
  cameraPosition: [0, 2.1, 5.6],
  lookAt: [0, 0.6, -0.7],
} as const;

const joinRowBits = (row: Bit[]) => join(row, "");
const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null);

/** The Kapuas bank at night: the numbered log cannons fire each row of the list over the river; Kak Ros records on the far bank. */
export function RedBank3D({ view, labels, hint, tag, onPick }: RedBank3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BankRig | null>(null);
  const viewRef = useRef<BankView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const { rows, diagonalBits } = view;
  const signature = `${join(map(rows, joinRowBits), "|")}#${join(diagonalBits, "")}#${join(labels, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildBankScene(scene, root, rows, diagonalBits, labels);
      const onPickForOnPick = (key: number) => onPickRef.current(key);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.cannons, "hit"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: noop,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // A new list rebuilds the board; volleys and records are read from a ref each frame.
    [rows, diagonalBits, labels]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.05, Math.min(0.4, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.7, Math.min(0.7, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepBank(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...RED_BANK_3D_STAGE} dependencies={[signature]} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
