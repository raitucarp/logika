"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { forEach, map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildRiverScene, type RiverRig } from "./arf-river-scene";
import { HOVER_GROW, stepRiver, type RiverView } from "./arf-river-motion";
import type { RaftKey } from "./arf-river-rafts";
import { VIEW_DIR, fitHall } from "./int-hall-fit";
import { attachOrbitPick, type OrbitState } from "./three-orbit-pick";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";

interface ArfRiver3DProps {
  readonly max: number;
  readonly view: RiverView;
  readonly hint: string;
  readonly onPick: (key: RaftKey) => void;
}

const STAGE_H = 420;
/** A hazy morning over the Musi, light enough for the light theme. */
const BACKDROP = "#f1e6cf";

const initialOrbit = (): OrbitState => ({
  rot: { x: 0, y: 0 },
  drag: { active: false, downX: 0, downY: 0, lastX: 0, lastY: 0 },
});

const readRaft = ({ userData }: THREE.Object3D): RaftKey | null => {
  const k = userData.raft;
  return k === "ulu" || k === "ilir" ? k : null;
};

const ARF_RIVER3_D_STAGE = {
  height: STAGE_H,
  fov: 40,
  backgroundColor: BACKDROP,
  cameraPosition: [0, VIEW_DIR.y * 7, VIEW_DIR.z * 7],
  lookAt: [0, 0, 0],
} as const;

/** Two raft houses on the Musi: hover a raft to light its roof, click it to read how it is built; drag to turn a little. */
export function ArfRiver3D({ max, view, hint, onPick }: ArfRiver3DProps) {
  const orbitRef = useRef(initialOrbit());
  const rigRef = useRef<RiverRig | null>(null);
  const hoverRef = useRef<RaftKey | null>(null);
  const viewRef = useRef<RiverView>(view);
  const onPickRef = useRef(onPick);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      rigRef.current = buildRiverScene(scene, root, max);
      const detach = attachOrbitPick<RaftKey>({
        domElement,
        camera,
        targets: map(rigRef.current.rafts, "hit"),
        state: orbitRef.current,
        readKey: readRaft,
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
    // Only a new cargo limit rebuilds the river; loads, tags and the picked raft are read from a ref each frame.
    [max],
  );

  const handleFrame = useCallback(({ root, camera, domElement }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    orbit.rot.x = Math.max(-0.12, Math.min(0.2, orbit.rot.x));
    orbit.rot.y = Math.max(-0.45, Math.min(0.45, orbit.rot.y));
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    const rig = rigRef.current;
    stepRiver(rig, viewRef.current, hoverRef.current, elapsed);
    if (!rig) return;
    fitHall(rig, root, camera, domElement.clientWidth, domElement.clientHeight);
    forEach(rig.rafts, ({ key, tag }) => {
      if (key === hoverRef.current) tag.scale.multiplyScalar(HOVER_GROW);
    });
  }, []);

  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.stageFrame()}>
        <ThreeStageCanvas {...ARF_RIVER3_D_STAGE} deps={[max]} onSetup={handleSetup} onFrame={handleFrame} />
      </div>
      {/* The caption sits under the stage, so it never covers a tag on it. */}
      <span className={lab.stageCaption()}>{hint}</span>
    </div>
  );
}
