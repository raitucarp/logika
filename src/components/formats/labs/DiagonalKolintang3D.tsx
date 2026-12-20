"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { concat, map, noop } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildKolintangScene, type KolintangRig } from "./diagonal-kolintang-scene";
import { stepKolintang, type KolintangView } from "./diagonal-kolintang-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface DiagonalKolintang3DProps {
  readonly songs: number;
  readonly beats: number;
  readonly view: KolintangView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (songNumber: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0.12, y: -0.18 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const DIAGONAL_KOLINTANG_3D_STAGE = {
  height: 440,
  fieldOfView: 40,
  backgroundColor: "#16202b",
  cameraPosition: [0, 2.3, 3.6],
  lookAt: [0, 0.3, -0.9],
} as const;

const readKey = ({ userData: { row } }: THREE.Object3D) => (typeof row === "number" && row > 0 ? row : null);

/** The kolintang of Oma Tine's sanggar: one row of bars per song, her own row in front; click a row to compare it with her tune. */
export function DiagonalKolintang3D({ songs, beats, view, hint, tag, onPick }: DiagonalKolintang3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<KolintangRig | null>(null);
  const viewRef = useRef<KolintangView>(view);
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
      rigRef.current = buildKolintangScene(scene, root, songs, beats);
      const onPickForOnPick = (songNumber: number) => onPickRef.current(songNumber);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(concat(rigRef.current.bars, rigRef.current.oma), "bar"),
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
    // The page, the tune and the playing are read from a ref each frame, so they never rebuild the bars.
    [songs, beats]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.05, Math.min(0.55, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.7, Math.min(0.7, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    stepKolintang(rigRef.current, viewRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...DIAGONAL_KOLINTANG_3D_STAGE}
        dependencies={[songs, beats]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
