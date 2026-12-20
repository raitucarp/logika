"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, noop } from "lodash-es";
import type { PartialFunctionReply, PartialFunctionSignal } from "@/data/schema/partial-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBeaconScene, type BeaconRig } from "./partial-function-beacon-scene";
import { stepBeacon, type BeaconView } from "./partial-function-beacon-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface PartialFunctionBeacon3DProps {
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionReply[];
  readonly view: BeaconView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (x: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.12, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const PARTIAL_FUNCTION_BEACON_3D_STAGE = {
  height: 420,
  fieldOfView: 42,
  backgroundColor: "#0b1726",
  cameraPosition: [0, 2.6, 6.4],
  lookAt: [0, 1.0, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null);

/** The Lengkuas lighthouse at night: click a boat to let it flash its signal; the lamp answers by the book or stays dark. */
export function PartialFunctionBeacon3D({ signals, replies, view, hint, tag, onPick }: PartialFunctionBeacon3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BeaconRig | null>(null);
  const viewRef = useRef<BeaconView>(view);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);
  const writeSignalColor = ({ id, color }: PartialFunctionSignal) => `${id}:${color}`;
  const writeReplyPattern = ({ id, pattern }: PartialFunctionReply) => `${id}:${pattern}`;

  const signature = `${join(map(signals, writeSignalColor), ",")}|${join(map(replies, writeReplyPattern), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildBeaconScene(scene, root, signals, replies);
      const onPickForOnPick = (key: string) => onPickRef.current(key);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(rigRef.current.boats, "hit"),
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
    // The book, the lit pairs and the flashes are read from a ref, so asking a boat never rebuilds the sea.
    [signals, replies]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.05, Math.min(0.5, orbit.rotation.x));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepBeacon(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...PARTIAL_FUNCTION_BEACON_3D_STAGE}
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
