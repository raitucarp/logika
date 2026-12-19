"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildSasandoScene, type SasRig } from "./cau-sasando-scene";
import { stepSasando, type SasRowView } from "./cau-sasando-motion";
import { VIEW_DIR, fitSasando } from "./cau-sasando-fit";
import type { SasKey } from "./cau-sasando-props";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface CauSasando3DProps {
  /** Rebuilds the stage when it changes (a new set S). */
  readonly setId: string;
  readonly rows: SasRowView[];
  readonly n: number;
  readonly lub: number;
  readonly lubText: string;
  readonly picked: SasKey | null;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: SasKey) => void;
}

const STAGE_H = 460;
const FOV = 36;

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** Bapa Lodo's sasando and the bamboo scale: drag to turn a little, hover to light a part, click to read it. */
export function CauSasando3D({ setId, rows, n, lub, lubText, picked, hint, tag, onPick }: CauSasando3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<SasRig | null>(null);
  const hoverRef = useRef<SasKey | null>(null);
  const viewRef = useRef({ rows, n, lub, picked });
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = { rows, n, lub, picked }; }, [rows, n, lub, picked]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const first = viewRef.current.rows[viewRef.current.n] ?? viewRef.current.rows[0];
      rigRef.current = buildSasandoScene(scene, root, { ...first.tags, lub: lubText });
      rigRef.current.anim = { from: viewRef.current.n, to: viewRef.current.n, t: 1 };
      const detach = attachOrbitPick<SasKey>({
        domElement,
        camera,
        targets: rigRef.current.targets,
        state: orbitRef.current,
        readKey: ({ userData }: THREE.Object3D) => {
          const { key = null }: { key?: SasKey | null } = userData;
          return key;
        },
        onHover: (key) => { hoverRef.current = key; },
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
        hoverRef.current = null;
      };
    },
    // Steps, hover and picks are read from refs each frame; only a new set (see `deps` below) rebuilds the stage.
    [lubText]
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.1, Math.min(0.3, orbit.rot.x));
    orbit.rot.y = Math.max(-0.5, Math.min(0.5, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepSasando(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitSasando(rig, root, camera, domElement.clientWidth, domElement.clientHeight);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className="space-y-2">
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          height={STAGE_H}
          fov={FOV}
          backgroundColor="#f3e6cc"
          cameraPosition={[0, 1 + VIEW_DIR.y * 6, VIEW_DIR.z * 6]}
          lookAt={[0, 1, 0]}
          deps={[setId, lubText]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover a tag on it. */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
