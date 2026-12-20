"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildMaterialScene, stepMaterial, type MaterialRig } from "./relation-set-rug-scene";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";
import type * as THREE from "three";

interface RelationSetWeave3DProps {
  /** Row/column labels (the same set on both axes). */
  readonly labels: string[];
  readonly raisedKeys: string[];
  readonly missKey: string | null;
  readonly hint: string;
  readonly onHover: (key: string | null) => void;
  readonly onPick: (key: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.12, y: -0.4 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const RELATION_SET_WEAVE_3D_STAGE = {
  height: 360,
  fieldOfView: 40,
  backgroundColor: "#131c29",
  cameraPosition: [0, 4.4, 5.6],
  lookAt: [0, -0.2, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null);

/** Orbitable 3D woven mat: raised, dyed tiles are the pairs of the chosen relation. */
export function RelationSetWeave3D({ labels, raisedKeys, missKey, hint, onHover, onPick }: RelationSetWeave3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<MaterialRig | null>(null);
  const raisedRef = useRef(new Set(raisedKeys));
  const missRef = useRef(missKey);
  const hoverRef = useRef<string | null>(null);
  const onHoverRef = useRef(onHover);
  const onPickRef = useRef(onPick);
  const setRaisedRefCurrent = () => {
    raisedRef.current = new Set(raisedKeys);
  };
  useEffect(setRaisedRefCurrent, [raisedKeys]);
  const setMissRefCurrent = () => {
    missRef.current = missKey;
  };
  useEffect(setMissRefCurrent, [missKey]);
  const setOnHoverRefCurrent = () => {
    onHoverRef.current = onHover;
  };
  useEffect(setOnHoverRefCurrent, [onHover]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const { rig, dispose } = buildMaterialScene(scene, root, labels);
      rigRef.current = rig;
      const onHoverForOnHover = (hoveredKey: string | null) => {
        hoverRef.current = hoveredKey;
        onHoverRef.current(hoveredKey);
      };
      const onPickForOnPick = (pickedKey: string) => onPickRef.current(pickedKey);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(rig.tiles, "mesh"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHoverForOnHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
        dispose();
      };
    },
    [labels]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext) => {
    const orbit = orbitRef.current;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    if (rigRef.current) stepMaterial(rigRef.current, raisedRef.current, hoverRef.current, missRef.current);
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...RELATION_SET_WEAVE_3D_STAGE}
        dependencies={[labels]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
      </div>
    </div>
  );
}
