"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { forEach, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildRiverScene, type RiverRig } from "./arithmetization-river-scene";
import { HOVER_GROW, stepRiver, type RiverView } from "./arithmetization-river-motion";
import type { RaftKey } from "./arithmetization-river-rafts";
import { VIEW_DIRECTION, fitHall } from "./integer-hall-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import type { RaftRig } from "./arithmetization-river-scene";

interface ArithmetizationRiver3DProps {
  readonly max: number;
  readonly view: RiverView;
  readonly hint: string;
  readonly onPick: (key: RaftKey) => void;
}

const STAGE_HEIGHT = 420;
/** A hazy morning over the Musi, light enough for the light theme. */
const BACKDROP = "#f1e6cf";

const initialOrbit = (): OrbitState => ({
  rotation: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const readRaft = ({ userData }: THREE.Object3D): RaftKey | null => {
  const raft = userData.raft;
  return raft === "ulu" || raft === "ilir" ? raft : null;
};

const ARITHMETIZATION_RIVER_3D_STAGE = {
  height: STAGE_HEIGHT,
  fieldOfView: 40,
  backgroundColor: BACKDROP,
  cameraPosition: [0, VIEW_DIRECTION.y * 7, VIEW_DIRECTION.z * 7],
  lookAt: [0, 0, 0],
} as const;

/** Two raft houses on the Musi: hover a raft to light its roof, click it to read how it is built; drag to turn a little. */
export function ArithmetizationRiver3D({ max, view, hint, onPick }: ArithmetizationRiver3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<RiverRig | null>(null);
  const hoverRef = useRef<RaftKey | null>(null);
  const viewRef = useRef<RiverView>(view);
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
      rigRef.current = buildRiverScene(scene, root, max);
      const onHover = (key: RaftKey | null) => {
        hoverRef.current = key;
      };
      const onPickForOnPick = (key: RaftKey) => onPickRef.current(key);
      const detach = attachOrbitPick<RaftKey>({
        canvasElement,
        camera,
        targets: map(rigRef.current.rafts, "hit"),
        state: orbitRef.current,
        readKey: readRaft,
        onHover: onHover,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
        hoverRef.current = null;
      };
    },
    // Only a new cargo limit rebuilds the river; loads, tags and the picked raft are read from a ref each frame.
    [max]
  );

  const handleFrame = useCallback(({ root, camera, canvasElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rotation.x = Math.max(-0.12, Math.min(0.2, orbit.rotation.x));
    orbit.rotation.y = Math.max(-0.45, Math.min(0.45, orbit.rotation.y));
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    const rig = rigRef.current;
    stepRiver(rig, viewRef.current, hoverRef.current, elapsed);
    if (!rig) return;
    fitHall(rig, root, camera, canvasElement.clientWidth, canvasElement.clientHeight);
    const growHoveredTag = ({ key, tag }: RaftRig) => {
      if (key === hoverRef.current) tag.scale.multiplyScalar(HOVER_GROW);
    };
    forEach(rig.rafts, growHoveredTag);
  }, []);

  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas
          {...ARITHMETIZATION_RIVER_3D_STAGE}
          dependencies={[max]}
          onSetup={handleSetup}
          onFrame={handleFrame}
        />
      </div>
      {/* The caption sits under the stage, so it never covers a tag on it. */}
      <span className={lab.stageCaption()}>{hint}</span>
    </div>
  );
}
