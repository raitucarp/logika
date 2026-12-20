"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { find, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import type { SchroederBernsteinBerthState } from "./schroeder-bernstein-plan";
import type { StraitLayout } from "./schroeder-bernstein-strait-layout";
import { buildStraitScene, type StraitRig, type StraitWords } from "./schroeder-bernstein-strait-scene";
import { HOVER_GROW, stepStrait, type StraitView } from "./schroeder-bernstein-strait-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";
import type { StraitBerthRig } from "./schroeder-bernstein-strait-scene";

interface SchroederBernsteinStrait3DProps {
  readonly layout: StraitLayout;
  readonly states: Record<string, SchroederBernsteinBerthState>;
  readonly words: StraitWords;
  readonly view: StraitView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: string) => void;
}

const STAGE_HEIGHT = 440;
/** The camera looks down on the strait from the south (Tidore's side); its distance is fitted every frame. */
const VIEW_DIRECTION = new THREE.Vector3(0, 1.7, 1).normalize();
/** Label glyph height in CSS pixels: a phone-width canvas, and anything wider. */
const labelPixels = (width: number) => (width < 520 ? 13 : 15);

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const SCHROEDER_BERNSTEIN_STRAIT_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: 40,
  backgroundColor: "#e9dcc0",
  cameraPosition: [0, 6.8, 4],
  lookAt: [0, 0, 0],
} as const;

const readKey = ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null);

/** The strait between Ternate and Tidore: hover a berth to light it, click it to read who lies there; the fleets cross on command. */
export function SchroederBernsteinStrait3D({
  layout,
  states,
  words,
  view,
  hint,
  tag,
  onPick,
}: SchroederBernsteinStrait3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<StraitRig | null>(null);
  const hoverRef = useRef<string | null>(null);
  const viewRef = useRef<StraitView>(view);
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
      rigRef.current = buildStraitScene(scene, root, layout, states, words);
      const onHover = (key: string | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: string) => onPickRef.current(key);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(rigRef.current.berths, "hit"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: onHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // A new route rebuilds the strait; sailing and picking are read from a ref each frame.
    [layout, states, words]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.15, Math.min(0.25, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.45, Math.min(0.45, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepStrait(rig, viewRef.current, hoverRef.current, elapsed);
    if (!rig) return;
    fitCamera(camera, worldCorners(rig.bounds, root), VIEW_DIRECTION);
    sizeLabels(rig.labels, camera, canvasElement.clientHeight, labelPixels(canvasElement.clientWidth));
    const isCurrentOrPicked = ({ key }: StraitBerthRig) => key === hoverRef.current || key === viewRef.current.picked;
    const lit = find(rig.berths, isCurrentOrPicked);
    if (lit) lit.label.scale.multiplyScalar(HOVER_GROW);
  }, []);
  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          {...SCHROEDER_BERNSTEIN_STRAIT_3D_STAGE}
          dependencies={[layout, states, words]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover a label on it. */}
      <div className={LAB_LOOKS.spreadRow}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
