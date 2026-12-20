"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, noop } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildScribeScene, type ScribeRig } from "./inverse-scribe-scene";
import { stepScribe } from "./inverse-scribe-motion";
import type { StripTrip } from "./inverse-strip-math";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface InverseScribe3DProps {
  readonly trip: StripTrip;
  /** Tags of the three rows (source, translation, back). */
  readonly tags: string[];
  /** Bumped to play the run again. */
  readonly run: number;
  readonly picked: number | null;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (slot: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.08, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const INVERSE_SCRIBE_3D_STAGE = {
  height: 380,
  fieldOfView: 42,
  backgroundColor: "#2a1d14",
  cameraPosition: [0, 3.0, 3.3],
  lookAt: [0, -0.05, 0.12],
} as const;

const showSymbolOrUnknown = (symbolId: string | undefined) => symbolId ?? "?";
const readKey = ({ userData: { slot } }: THREE.Object3D) => (typeof slot === "number" ? slot : null);

/** Puang Sitti's writing table: the strip on top, its translation below, and what came back at the front. */
export function InverseScribe3D({ trip, tags, run, picked, hint, tag, onPick }: InverseScribe3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<ScribeRig | null>(null);
  const pickedRef = useRef<number | null>(picked);
  const onPickRef = useRef(onPick);
  const setPickedRefCurrent = () => {
    pickedRef.current = picked;
  };
  useEffect(setPickedRefCurrent, [picked]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const signature = `${join(trip.source, ",")}|${join(map(trip.middle, showSymbolOrUnknown), ",")}|${join(
    map(trip.result, showSymbolOrUnknown),
    ","
  )}|${trip.kinds.source}|${run}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const rig = buildScribeScene(scene, root, trip, tags);
      rigRef.current = rig;
      const onPickForOnPick = (slot: number) => onPickRef.current(slot);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rig.tiles, "hit"),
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
    // The picked place is read from a ref each frame, so picking a tile never replays the run.
    [trip, tags]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.y = Math.max(-0.8, Math.min(0.8, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepScribe(rigRef.current, elapsed, pickedRef.current);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...INVERSE_SCRIBE_3D_STAGE}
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
