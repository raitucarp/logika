"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { concat, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildKolintangScene, type KolintangRig } from "./dgn-kolintang-scene";
import { stepKolintang, type KolintangView } from "./dgn-kolintang-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface DgnKolintang3DProps {
  readonly songs: number;
  readonly beats: number;
  readonly view: KolintangView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (k: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0.12, y: -0.18 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The kolintang of Oma Tine's sanggar: one row of bars per song, her own row in front; click a row to compare it with her tune. */
export function DgnKolintang3D({ songs, beats, view, hint, tag, onPick }: DgnKolintang3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<KolintangRig | null>(null);
  const viewRef = useRef<KolintangView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildKolintangScene(scene, root, songs, beats);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(concat(rigRef.current.bars, rigRef.current.oma), "bar"),
        state: orbitRef.current,
        readKey: ({ userData: { row } }: THREE.Object3D) => (typeof row === "number" && row > 0 ? row : null),
        onHover: () => undefined,
        onPick: (k) => onPickRef.current(k),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // The page, the tune and the playing are read from a ref each frame, so they never rebuild the bars.
    [songs, beats]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.05, Math.min(0.55, orbit.rot.x));
    orbit.rot.y = Math.max(-0.7, Math.min(0.7, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    stepKolintang(rigRef.current, viewRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={440}
        fov={40}
        backgroundColor="#16202b"
        cameraPosition={[0, 2.3, 3.6]}
        lookAt={[0, 0.3, -0.9]}
        deps={[songs, beats]}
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
