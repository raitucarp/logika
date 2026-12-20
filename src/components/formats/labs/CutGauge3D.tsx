"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildGaugeScene, type GaugeRig, type GaugeSpecification } from "./cut-gauge-scene";
import { stepGauge, type GaugeView } from "./cut-gauge-motion";
import { VIEW_DIRECTION, fitGauge } from "./cut-gauge-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";

interface CutGauge3DProps {
  readonly specification: GaugeSpecification;
  readonly view: Omit<GaugeView, "hovered">;
  readonly hint: string;
  readonly caption: string;
  readonly tag: string | null;
  readonly onPick: (index: number) => void;
}

const STAGE_HEIGHT = 460;
const FIELD_OF_VIEW = 38;

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const CUT_GAUGE_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: FIELD_OF_VIEW,
  backgroundColor: "#f1e6cc",
  cameraPosition: [0, VIEW_DIRECTION.y * 8, VIEW_DIRECTION.z * 8],
  lookAt: [0, 1.5, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null);

/** The gauge of Lake Limboto in 3D: water rising and falling on a post of fraction notches; hover or click a notch. */
export function CutGauge3D({ specification, view, hint, caption, tag, onPick }: CutGauge3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<GaugeRig | null>(null);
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
  // Only a new set of notches rebuilds the post; the water level is read from a ref every frame.
  const signature = `${join(specification.labels, ",")}|${join(specification.tagsSub, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      rigRef.current = buildGaugeScene(scene, root, specification);
      const onHover = (key: number | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: number) => onPickRef.current(key);
      const detach = attachOrbitPick<number>({
        canvasElement,
        camera,
        targets: map(rigRef.current.notches, "hit"),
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
    [specification]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.1, Math.min(0.25, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.5, Math.min(0.5, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepGauge(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitGauge(rig, root, camera, canvasElement.clientWidth, canvasElement.clientHeight);
  }, []);

  const stageTagText = tag ?? caption;
  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          {...CUT_GAUGE_3D_STAGE}
          dependencies={[signature]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover the notch labels. */}
      <div className={LAB_LOOKS.spreadRow}>
        <span className={lab.stageCaption()}>{hint}</span>
        <span className={LAB_LOOKS.stageTag}>{stageTagText}</span>
      </div>
    </div>
  );
}
