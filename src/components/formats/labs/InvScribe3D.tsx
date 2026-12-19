"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildScribeScene, type ScribeRig } from "./inv-scribe-scene";
import { stepScribe } from "./inv-scribe-motion";
import type { StripTrip } from "./inv-strip-math";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface InvScribe3DProps {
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
  rot: { x: 0.08, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** Puang Sitti's writing table: the strip on top, its translation below, and what came back at the front. */
export function InvScribe3D({ trip, tags, run, picked, hint, tag, onPick }: InvScribe3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<ScribeRig | null>(null);
  const pickedRef = useRef<number | null>(picked);
  const onPickRef = useRef(onPick);
  useEffect(() => { pickedRef.current = picked; }, [picked]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const sig = `${join(trip.source, ",")}|${join(map(trip.middle, (v) => v ?? "?"), ",")}|${join(map(trip.result, (v) => v ?? "?"), ",")}|${trip.kinds.source}|${run}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const rig = buildScribeScene(scene, root, trip, tags);
      rigRef.current = rig;
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rig.tiles, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { slot } }: THREE.Object3D) => (typeof slot === "number" ? slot : null),
        onHover: () => undefined,
        onPick: (slot) => onPickRef.current(slot),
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
    orbit.rot.y = Math.max(-0.8, Math.min(0.8, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepScribe(rigRef.current, elapsed, pickedRef.current);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={380}
        fov={42}
        backgroundColor="#2a1d14"
        cameraPosition={[0, 3.0, 3.3]}
        lookAt={[0, -0.05, 0.12]}
        deps={[sig]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
