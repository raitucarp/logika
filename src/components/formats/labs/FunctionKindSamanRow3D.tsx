"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, noop } from "lodash-es";
import type { FunctionKindMember } from "@/data/schema/function-kinds-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildRowScene, type RowRig } from "./function-kind-saman-scene";
import { stepRow, type RowView } from "./function-kind-saman-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";
import type { DancerRig } from "./function-kind-saman-scene";

interface FunctionKindSamanRow3DProps {
  readonly dancers: FunctionKindMember[];
  readonly rugs: FunctionKindMember[];
  readonly view: RowView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.05, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const FUNCTION_KIND_SAMAN_ROW_3D_STAGE = {
  height: 380,
  fieldOfView: 42,
  backgroundColor: "#9fb8c4",
  cameraPosition: [0, 2.5, 4.6],
  lookAt: [0, 0.25, -0.1],
} as const;

const createTarget = ({ figure }: DancerRig) => figure.hit;
const readKey = ({ userData: { dancerId } }: THREE.Object3D) => (typeof dancerId === "string" ? dancerId : null);

/** The Saman row by the lake: dancers walk from the back to their kerawang mats; click one to send him to the next mat. */
export function FunctionKindSamanRow3D({ dancers, rugs, view, hint, tag, onPick }: FunctionKindSamanRow3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<RowRig | null>(null);
  const viewRef = useRef<RowView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const signature = `${join(map(dancers, "id"), ",")}|${join(map(rugs, "id"), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const rig = buildRowScene(scene, root, dancers, rugs);
      rigRef.current = rig;
      const onPickForOnPick = (id: string) => onPickRef.current(id);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(rig.dancers, createTarget),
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
    // Who kneels where is read from a ref each frame, so moving a dancer never rebuilds the row.
    [dancers, rugs]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.y = Math.max(-0.9, Math.min(0.9, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepRow(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...FUNCTION_KIND_SAMAN_ROW_3D_STAGE}
        dependencies={[signature]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
