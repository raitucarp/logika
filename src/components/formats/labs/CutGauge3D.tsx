"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildGaugeScene, type GaugeRig, type GaugeSpec } from "./cut-gauge-scene";
import { stepGauge, type GaugeView } from "./cut-gauge-motion";
import { VIEW_DIR, fitGauge } from "./cut-gauge-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";

interface CutGauge3DProps {
  readonly spec: GaugeSpec;
  readonly view: Omit<GaugeView, "hovered">;
  readonly hint: string;
  readonly caption: string;
  readonly tag: string | null;
  readonly onPick: (i: number) => void;
}

const STAGE_H = 460;
const FOV = 38;

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const CUT_GAUGE3_D_STAGE = {
  height: STAGE_H,
  fov: FOV,
  backgroundColor: "#f1e6cc",
  cameraPosition: [0, VIEW_DIR.y * 8, VIEW_DIR.z * 8],
  lookAt: [0, 1.5, 0],
} as const;

/** The gauge of Lake Limboto in 3D: water rising and falling on a post of fraction notches; hover or click a notch. */
export function CutGauge3D({ spec, view, hint, caption, tag, onPick }: CutGauge3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<GaugeRig | null>(null);
  const viewRef = useRef(view);
  const hoverRef = useRef<number | null>(null);
  const onPickRef = useRef(onPick);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);
  // Only a new set of notches rebuilds the post; the water level is read from a ref every frame.
  const sig = `${join(spec.labels, ",")}|${join(spec.tagsSub, ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildGaugeScene(scene, root, spec);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.notches, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "number" ? key : null),
        onHover: (key) => {
          hoverRef.current = key;
        },
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
        hoverRef.current = null;
      };
    },
    [spec],
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.1, Math.min(0.25, orbit.rot.x));
    orbit.rot.y = Math.max(-0.5, Math.min(0.5, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepGauge(rig, { ...viewRef.current, hovered: hoverRef.current }, elapsed);
    if (rig) fitGauge(rig, root, camera, domElement.clientWidth, domElement.clientHeight);
  }, []);

  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas {...CUT_GAUGE3_D_STAGE} deps={[sig]} onSetup={handleSetup} onFrame={handleFrame} />
      </div>
      {/* Captions sit under the stage, so they never cover the notch labels. */}
      <div className={LAB_LOOKS.spreadRow}>
        <span className={lab.stageCaption()}>{hint}</span>
        <span className={LAB_LOOKS.stageTag}>{tag ?? caption}</span>
      </div>
    </div>
  );
}
