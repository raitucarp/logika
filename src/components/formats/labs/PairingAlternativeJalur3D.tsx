"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { map, noop } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildJalurScene, type JalurRig } from "./pairing-alternative-jalur-scene";
import { stepJalur, type JalurView } from "./pairing-alternative-jalur-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface PairingAlternativeJalur3DProps {
  readonly seats: number;
  readonly view: JalurView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (seat: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.12, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const PAIRING_ALTERNATIVE_JALUR_3D_STAGE = {
  height: 400,
  fieldOfView: 40,
  backgroundColor: "#cfd8c4",
  cameraPosition: [0, 2.4, 6.4],
  lookAt: [0, 0.15, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null);

/** The jalur on the Kuantan in 3D: rowers in clan colours and hat shapes; a called seat's rower stands up. */
export function PairingAlternativeJalur3D({ seats, view, hint, tag, onPick }: PairingAlternativeJalur3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<JalurRig | null>(null);
  const viewRef = useRef<JalurView>(view);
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
      rigRef.current = buildJalurScene(scene, root, seats);
      const onPickForOnPick = (seat: number) => onPickRef.current(seat);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.seats, "hit"),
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
    // The seating and the call are read from a ref each frame, so they never rebuild the canoe.
    [seats]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.05, Math.min(0.5, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.9, Math.min(0.9, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepJalur(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...PAIRING_ALTERNATIVE_JALUR_3D_STAGE}
        dependencies={[seats]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
