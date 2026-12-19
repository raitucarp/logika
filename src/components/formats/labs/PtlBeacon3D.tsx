"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import type { PtlReply, PtlSignal } from "@/data/schema/partial-lab";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBeaconScene, type BeaconRig } from "./ptl-beacon-scene";
import { stepBeacon, type BeaconView } from "./ptl-beacon-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface PtlBeacon3DProps {
  readonly signals: PtlSignal[];
  readonly replies: PtlReply[];
  readonly view: BeaconView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (x: string) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.12, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The Lengkuas lighthouse at night: click a boat to let it flash its signal; the lamp answers by the book or stays dark. */
export function PtlBeacon3D({ signals, replies, view, hint, tag, onPick }: PtlBeacon3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BeaconRig | null>(null);
  const viewRef = useRef<BeaconView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const sig = `${join(map(signals, ({ id, color }) => `${id}:${color}`), ",")}|${join(map(replies, ({ id, pattern }) => `${id}:${pattern}`), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildBeaconScene(scene, root, signals, replies);
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(rigRef.current.boats, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null),
        onHover: () => undefined,
        onPick: (key) => onPickRef.current(key),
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
    orbit.rot.x = Math.max(-0.05, Math.min(0.5, orbit.rot.x));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepBeacon(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={420}
        fov={42}
        backgroundColor="#0b1726"
        cameraPosition={[0, 2.6, 6.4]}
        lookAt={[0, 1.0, 0]}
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
