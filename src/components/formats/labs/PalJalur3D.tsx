"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildJalurScene, type JalurRig } from "./pal-jalur-scene";
import { stepJalur, type JalurView } from "./pal-jalur-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface PalJalur3DProps {
  readonly seats: number;
  readonly view: JalurView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (seat: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.12, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The jalur on the Kuantan in 3D: rowers in clan colours and hat shapes; a called seat's rower stands up. */
export function PalJalur3D({ seats, view, hint, tag, onPick }: PalJalur3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<JalurRig | null>(null);
  const viewRef = useRef<JalurView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildJalurScene(scene, root, seats);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.seats, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null),
        onHover: () => undefined,
        onPick: (seat) => onPickRef.current(seat),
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
    orbit.rot.x = Math.max(-0.05, Math.min(0.5, orbit.rot.x));
    orbit.rot.y = Math.max(-0.9, Math.min(0.9, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepJalur(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={400}
        fov={40}
        backgroundColor="#cfd8c4"
        cameraPosition={[0, 2.4, 6.4]}
        lookAt={[0, 0.15, 0]}
        deps={[seats]}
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
