"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBeachScene, type BeachRig, type BeachSpecification } from "./field-beach-scene";
import { stepBeach, type BeachView } from "./field-beach-motion";
import { VIEW_DIRECTION, fitBeach } from "./field-beach-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface FieldBeach3DProps {
  readonly specification: BeachSpecification;
  readonly view: Omit<BeachView, "hovered">;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (index: number) => void;
}

const STAGE_HEIGHT = 440;
const FIELD_OF_VIEW = 38;

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const FIELD_BEACH_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: FIELD_OF_VIEW,
  backgroundColor: "#f4e6cb",
  cameraPosition: [0, VIEW_DIRECTION.y * 9, VIEW_DIRECTION.z * 9],
  lookAt: [0, 0.6, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null);

/** The beach of Majene in 3D: the sandeq on its trestles and the thirteen flags of the checklist; hover or click a flag. */
export function FieldBeach3D({ specification, view, hint, tag, onPick }: FieldBeach3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BeachRig | null>(null);
  const viewRef = useRef(view);
  const hoverRef = useRef<number | null>(null);
  const onPickRef = useRef(onPick);
  const setViewRefCurrent = () => {
    viewRef.current = view;
  };
  useEffect(setViewRefCurrent, [view]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);
  const signature = `${join(specification.codes, ",")}|${join(map(specification.marks), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildBeachScene(scene, root, specification);
      const onHover = (key: number | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: number) => onPickRef.current(key);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.flags, "hit"),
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
    // Verdicts, runs and picks are read from refs each frame; only new flag codes rebuild the beach.
    [specification]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.12, Math.min(0.22, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.45, Math.min(0.45, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepBeach(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitBeach(rig, root, camera, canvasElement.clientWidth, canvasElement.clientHeight);
  }, []);
  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          {...FIELD_BEACH_3D_STAGE}
          dependencies={[signature]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover a flag's tag. */}
      <div className={LAB_LOOKS.spreadRow}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
