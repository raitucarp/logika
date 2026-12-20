"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildMatScene, stepMat, type MatRig } from "./relset-mat-scene";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface RelSetMat3DProps {
  /** Row/column labels (the same set on both axes). */
  readonly labels: string[];
  readonly raisedKeys: string[];
  readonly missKey: string | null;
  readonly hint: string;
  readonly onHover: (key: string | null) => void;
  readonly onPick: (key: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.12, y: -0.4 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const REL_SET_MAT3_D_STAGE = {
  height: 360,
  fov: 40,
  backgroundColor: "#131c29",
  cameraPosition: [0, 4.4, 5.6],
  lookAt: [0, -0.2, 0],
} as const;

/** Orbitable 3D woven mat: raised, dyed tiles are the pairs of the chosen relation. */
export function RelSetMat3D({ labels, raisedKeys, missKey, hint, onHover, onPick }: RelSetMat3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<MatRig | null>(null);
  const raisedRef = useRef(new Set(raisedKeys));
  const missRef = useRef(missKey);
  const hoverRef = useRef<string | null>(null);
  const onHoverRef = useRef(onHover);
  const onPickRef = useRef(onPick);
  useEffect(() => {
    raisedRef.current = new Set(raisedKeys);
  }, [raisedKeys]);
  useEffect(() => {
    missRef.current = missKey;
  }, [missKey]);
  useEffect(() => {
    onHoverRef.current = onHover;
  }, [onHover]);
  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const { rig, dispose } = buildMatScene(scene, root, labels);
      rigRef.current = rig;
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(rig.tiles, "mesh"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }) => (typeof key === "string" ? key : null),
        onHover: (k) => {
          hoverRef.current = k;
          onHoverRef.current(k);
        },
        onPick: (k) => onPickRef.current(k),
      });
      return () => {
        detach();
        rigRef.current = null;
        dispose();
      };
    },
    [labels],
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext) => {
    const orbit = orbitRef.current;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    if (rigRef.current) stepMat(rigRef.current, raisedRef.current, hoverRef.current, missRef.current);
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...REL_SET_MAT3_D_STAGE} deps={[labels]} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
      </div>
    </div>
  );
}
