"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import type { ReflRowStatus, ReflTile } from "@/data/schema/reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildPendapa } from "./refl-pendapa-scene";
import { placeRow, stepRow, type TileRig } from "./refl-pendapa-tiles";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";

interface ReflPendapa3DProps {
  readonly row: ReflTile[];
  readonly rowKey: string;
  readonly status: ReflRowStatus;
  readonly hint: string;
  readonly tag: string;
  readonly onRemove: (slot: number) => void;
}

const REFL_PENDAPA3_D_STAGE = {
  height: 340,
  fov: 42,
  backgroundColor: "#131c29",
  cameraPosition: [0, 1.5, 7.6],
  lookAt: [0, 0.45, 0],
} as const;

/** The pendapa table: word blocks in a row, a lantern that lights only for a real sentence. */
export function ReflPendapa3D({ row, rowKey, status, hint, tag, onRemove }: ReflPendapa3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rot: { x: 0.1, y: -0.3 } });
  const rigRef = useRef<TileRig | null>(null);
  const statusRef = useRef(status);
  const onRemoveRef = useRef(onRemove);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);
  useEffect(() => {
    onRemoveRef.current = onRemove;
  }, [onRemove]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const lantern = buildPendapa(scene, root);
      const rig = placeRow(root, row, status, lantern);
      rigRef.current = rig;
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: rig.tiles,
        state: orbitRef.current,
        readKey: ({ userData: { slot } }: THREE.Object3D) => (typeof slot === "number" ? slot : null),
        onHover: () => undefined,
        onPick: (slot) => onRemoveRef.current(slot),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    [row, status],
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    const rig = rigRef.current;
    if (rig) stepRow(rig, statusRef.current, elapsed);
    const drift = orbit.drag.active ? 0 : Math.sin(elapsed * 0.3) * 0.0008;
    orbit.rot.y += drift;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...REFL_PENDAPA3_D_STAGE} deps={[rowKey, status]} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        <span className={LAB_LOOKS.stageTag}>
          <RichMathText text={tag} />
        </span>
      </div>
    </div>
  );
}
