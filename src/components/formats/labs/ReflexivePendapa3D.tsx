"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import type { ReflexiveRowStatus, ReflexiveTile } from "@/data/schema/reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildPendapa } from "./reflexive-pendapa-scene";
import { placeRow, stepRow, type TileRig } from "./reflexive-pendapa-tiles";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { noop } from "lodash-es";

interface ReflexivePendapa3DProps {
  readonly row: ReflexiveTile[];
  readonly rowKey: string;
  readonly status: ReflexiveRowStatus;
  readonly hint: string;
  readonly tag: string;
  readonly onRemove: (slot: number) => void;
}

const REFLEXIVE_PENDAPA_3D_STAGE = {
  height: 340,
  fieldOfView: 42,
  backgroundColor: "#131c29",
  cameraPosition: [0, 1.5, 7.6],
  lookAt: [0, 0.45, 0],
} as const;

const readKey = ({ userData: { slot } }: THREE.Object3D) => (typeof slot === "number" ? slot : null);

/** The pendapa table: word blocks in a row, a lantern that lights only for a real sentence. */
export function ReflexivePendapa3D({ row, rowKey, status, hint, tag, onRemove }: ReflexivePendapa3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rotation: { x: 0.1, y: -0.3 } });
  const rigRef = useRef<TileRig | null>(null);
  const statusRef = useRef(status);
  const onRemoveRef = useRef(onRemove);
  const setStatusRefCurrent = () => {
    statusRef.current = status;
  };
  useEffect(setStatusRefCurrent, [status]);
  const setOnRemoveRefCurrent = () => {
    onRemoveRef.current = onRemove;
  };
  useEffect(setOnRemoveRefCurrent, [onRemove]);

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const lantern = buildPendapa(scene, root);
      const rig = placeRow(root, row, status, lantern);
      rigRef.current = rig;
      const onPick = (slot: number) => onRemoveRef.current(slot);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: rig.tiles,
        state: orbitRef.current,
        readKey: readKey,
        onHover: noop,
        onPick: onPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    [row, status]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    const rig = rigRef.current;
    if (rig) stepRow(rig, statusRef.current, elapsed);
    const drift = orbit.drag.active ? 0 : Math.sin(elapsed * 0.3) * 0.0008;
    orbit.rotation.y += drift;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...REFLEXIVE_PENDAPA_3D_STAGE}
        dependencies={[rowKey, status]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        <span className={LAB_LOOKS.stageTag}>
          <RichMathText text={tag} />
        </span>
      </div>
    </div>
  );
}
