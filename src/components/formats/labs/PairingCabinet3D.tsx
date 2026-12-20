"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { map, noop } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildCabinetScene, type CabinetRig } from "./pairing-cabinet-scene";
import { stepCabinet, type CabinetView } from "./pairing-cabinet-motion";
import { frameCabinet } from "./pairing-cabinet-frame";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface PairingCabinet3DProps {
  readonly size: number;
  readonly compartments: number;
  readonly view: CabinetView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: string) => void;
}

const STAGE_HEIGHT = 440;
const FIELD_OF_VIEW = 40;

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: -0.12 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const PAIRING_CABINET_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: FIELD_OF_VIEW,
  backgroundColor: "#e8d8bd",
  cameraPosition: [0, 1.6, 5.0],
  lookAt: [0, 1.1, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null);

/** Engkong Liong's wall cabinet in 3D: click a drawer (or ask for a code) and it slides out showing its code slip. */
export function PairingCabinet3D({ size, compartments, view, hint, tag, onPick }: PairingCabinet3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<CabinetRig | null>(null);
  const viewRef = useRef<CabinetView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildCabinetScene(scene, root, size, compartments);
      const onPickForOnPick = (key: string) => onPickRef.current(key);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(rigRef.current.drawers, "front"),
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
    // Opening drawers is read from a ref each frame, so it never rebuilds the cabinet.
    [size, compartments]
  );

  const handleFrame = useCallback(
    ({ root, camera }: ThreeStageContext, elapsed: number) => {
      const labelHeight = frameCabinet(camera, size, STAGE_HEIGHT);
      if (rigRef.current) rigRef.current.labelHeight = labelHeight;
      const orbit = orbitRef.current;
      orbit.rotation.x = Math.max(-0.05, Math.min(0.3, orbit.rotation.x));
      orbit.rotation.y = Math.max(-0.6, Math.min(0.6, orbit.rotation.y));
      root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
      stepCabinet(rigRef.current, viewRef.current, elapsed);
    },
    [size]
  );
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...PAIRING_CABINET_3D_STAGE}
        dependencies={[size, compartments]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
