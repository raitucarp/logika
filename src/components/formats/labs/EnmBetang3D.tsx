"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { join, map, toPairs } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildBetangScene, type BetangRig } from "./enm-betang-scene";
import { stepBetang, type BetangHover, type BetangView } from "./enm-betang-motion";
import { createBetangCam, frameBetang } from "./enm-betang-camera";
import type { BetangRun } from "./enm-betang-path";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface EnmBetang3DProps {
  dMin: number;
  dMax: number;
  run: BetangRun;
  badges: Record<string, string>;
  view: BetangView;
  hint: string;
  tag: string | null;
  onPick: (x: number) => void;
}

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

/** The endless longhouse on the Kahayan: Tingang runs the roll call door by door (the camera follows him); hover a door to light it, click it to ask for its turn. */
export function EnmBetang3D({ dMin, dMax, run, badges, view, hint, tag, onPick }: EnmBetang3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<BetangRig | null>(null);
  const camRef = useRef(createBetangCam());
  const hoverRef = useRef<BetangHover>({ door: null });
  const viewRef = useRef<BetangView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const sig = `${dMin}:${dMax}|${join(map(run.stops, (s) => `${s.n}>${s.x}`), ",")}|${run.runOff}|${join(map(toPairs(badges), (p) => join(p, "=")), ",")}`;

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildBetangScene(scene, camera, root, dMin, dMax, run, badges);
      const detach = attachOrbitPick<number>({
        domElement,
        camera,
        targets: map(rigRef.current.doors, "hit"),
        state: orbitRef.current,
        readKey: (obj: THREE.Object3D) => (typeof obj.userData.key === "number" ? (obj.userData.key as number) : null),
        onHover: (key) => {
          hoverRef.current.door = key;
        },
        onPick: (key) => onPickRef.current(key),
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // A new calling order rebuilds the house with its own badges; starting or resetting a run is read from a ref.
    [dMin, dMax, run, badges]
  );

  const handleFrame = useCallback(
    ({ camera }: ThreeStageContext, elapsed: number) => {
      const rig = rigRef.current;
      stepBetang(rig, viewRef.current, hoverRef.current, elapsed);
      if (!rig) return;
      rig.sizeMist(camera);
      frameBetang(camera, camRef.current, orbitRef.current, rig.runner.position.x, dMin, dMax);
    },
    [dMin, dMax]
  );

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={400}
        fov={40}
        backgroundColor="#d9ddd0"
        cameraPosition={[0.9, 1.6, 3.3]}
        lookAt={[0.9, 0.48, -0.15]}
        deps={[sig]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {tag !== null && <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span>}
      </div>
    </div>
  );
}
