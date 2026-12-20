"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildSasandoScene, type SasRig } from "./cauchy-sasando-scene";
import { stepSasando, type SasRowView } from "./cauchy-sasando-motion";
import { VIEW_DIRECTION, fitSasando } from "./cauchy-sasando-fit";
import type { SasKey } from "./cauchy-sasando-props";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface CauchySasando3DProps {
  /** Rebuilds the stage when it changes (a new set S). */
  readonly setId: string;
  readonly rows: SasRowView[];
  readonly stepNumber: number;
  readonly leastUpperBound: number;
  readonly leastUpperBoundText: string;
  readonly picked: SasKey | null;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: SasKey) => void;
}

const STAGE_HEIGHT = 460;
const FIELD_OF_VIEW = 36;

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const CAUCHY_SASANDO_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: FIELD_OF_VIEW,
  backgroundColor: "#f3e6cc",
  cameraPosition: [0, 1 + VIEW_DIRECTION.y * 6, VIEW_DIRECTION.z * 6],
  lookAt: [0, 1, 0],
} as const;

const readKey = ({ userData }: THREE.Object3D) => {
  const { key = null }: { key?: SasKey | null } = userData;
  return key;
};

/** Bapa Lodo's sasando and the bamboo scale: drag to turn a little, hover to light a part, click to read it. */
export function CauchySasando3D({
  setId,
  rows,
  stepNumber,
  leastUpperBound,
  leastUpperBoundText,
  picked,
  hint,
  tag,
  onPick,
}: CauchySasando3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<SasRig | null>(null);
  const hoverRef = useRef<SasKey | null>(null);
  const viewRef = useRef({ rows, step: stepNumber, leastUpperBound, picked });
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = { rows, step: stepNumber, leastUpperBound, picked };
  };
  useEffect(setViewRefCurrent, [rows, stepNumber, leastUpperBound, picked]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const first = viewRef.current.rows[viewRef.current.step] ?? viewRef.current.rows[0];
      rigRef.current = buildSasandoScene(scene, root, { ...first.tags, leastUpperBound: leastUpperBoundText });
      rigRef.current.animation = { from: viewRef.current.step, to: viewRef.current.step, progress: 1 };
      const onHover = (key: SasKey | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: SasKey) => onPickRef.current(key);
      const detach = attachOrbitPick<SasKey>({
        canvasElement,
        camera,
        targets: rigRef.current.targets,
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
        hoverRef.current = null;
      };
    },
    // Steps, hover and picks are read from refs each frame; only a new set (see `deps` below) rebuilds the stage.
    [leastUpperBoundText]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.1, Math.min(0.3, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.5, Math.min(0.5, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepSasando(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitSasando(rig, root, camera, canvasElement.clientWidth, canvasElement.clientHeight);
  }, []);
  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          {...CAUCHY_SASANDO_3D_STAGE}
          dependencies={[setId, leastUpperBoundText]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover a tag on it. */}
      <div className={LAB_LOOKS.spreadRow}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
