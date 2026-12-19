"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { find, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import type { SbnBerthState } from "./sbn-plan";
import type { StraitLayout } from "./sbn-strait-layout";
import { buildStraitScene, type StraitRig, type StraitWords } from "./sbn-strait-scene";
import { HOVER_GROW, stepStrait, type StraitView } from "./sbn-strait-motion";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { fitCamera, sizeLabels, worldCorners } from "./zig-three-fit";
import { lab } from "./lab.styles";

interface SbnStrait3DProps {
  readonly layout: StraitLayout;
  readonly states: Record<string, SbnBerthState>;
  readonly words: StraitWords;
  readonly view: StraitView;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (key: string) => void;
}

const STAGE_H = 440;
/** The camera looks down on the strait from the south (Tidore's side); its distance is fitted every frame. */
const VIEW_DIR = new THREE.Vector3(0, 1.7, 1).normalize();
/** Label glyph height in CSS pixels: a phone-width canvas, and anything wider. */
const labelPx = (width: number) => (width < 520 ? 13 : 15);

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The strait between Ternate and Tidore: hover a berth to light it, click it to read who lies there; the fleets cross on command. */
export function SbnStrait3D({ layout, states, words, view, hint, tag, onPick }: SbnStrait3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<StraitRig | null>(null);
  const hoverRef = useRef<string | null>(null);
  const viewRef = useRef<StraitView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildStraitScene(scene, root, layout, states, words);
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(rigRef.current.berths, "hit"),
        state: orbitRef.current,
        readKey: ({ userData: { key } }: THREE.Object3D) => (typeof key === "string" ? key : null),
        onHover: (key) => { hoverRef.current = key; },
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // A new route rebuilds the strait; sailing and picking are read from a ref each frame.
    [layout, states, words]
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.15, Math.min(0.25, orbit.rot.x));
    orbit.rot.y = Math.max(-0.45, Math.min(0.45, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepStrait(rig, viewRef.current, hoverRef.current, elapsed);
    if (!rig) return;
    fitCamera(camera, worldCorners(rig.bounds, root), VIEW_DIR);
    sizeLabels(rig.labels, camera, domElement.clientHeight, labelPx(domElement.clientWidth));
    const lit = find(rig.berths, ({ key }) => key === hoverRef.current || key === viewRef.current.picked);
    if (lit) lit.label.scale.multiplyScalar(HOVER_GROW);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className="space-y-2">
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          height={STAGE_H}
          fov={40}
          backgroundColor="#e9dcc0"
          cameraPosition={[0, 6.8, 4]}
          lookAt={[0, 0, 0]}
          deps={[layout, states, words]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* Captions sit under the stage, so they never cover a label on it. */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
