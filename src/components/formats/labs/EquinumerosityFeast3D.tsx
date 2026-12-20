"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildFeastScene, type FeastRig, type FeastSpecification } from "./equinumerosity-feast-scene";
import { stepFeast, type FeastView } from "./equinumerosity-feast-motion";
import { VIEW_DIRECTION, fitFeast } from "./equinumerosity-feast-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface EquinumerosityFeast3DProps {
  readonly specification: FeastSpecification;
  readonly view: Omit<FeastView, "hovered">;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (index: number) => void;
}

const STAGE_HEIGHT = 440;
const FIELD_OF_VIEW = 40;

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const EQUINUMEROSITY_FEAST_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: FIELD_OF_VIEW,
  backgroundColor: "#f3e6cc",
  cameraPosition: [0, VIEW_DIRECTION.y * 8, VIEW_DIRECTION.z * 8],
  lookAt: [0, 0, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null);

/** The begibung in 3D: diners round two dulang, Inaq Sinah laying one plate by each; hover or click a diner. */
export function EquinumerosityFeast3D({ specification, view, hint, tag, onPick }: EquinumerosityFeast3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<FeastRig | null>(null);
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
  const signature = `${specification.isEndless}|${specification.diners}|${specification.plates}|${join(specification.before, ",")}|${join(specification.after, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildFeastScene(scene, root, specification);
      const onHover = (key: number | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: number) => onPickRef.current(key);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.diners, "hit"),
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
    // Laying plates and picking are read from refs each frame; only a new seating rebuilds the feast.
    [specification]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.12, Math.min(0.3, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.6, Math.min(0.6, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepFeast(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitFeast(rig, root, camera, canvasElement.clientWidth, canvasElement.clientHeight);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...EQUINUMEROSITY_FEAST_3D_STAGE}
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
