"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import type { KonigKnot } from "./tree-konig-math";
import { addBanyanLights, clearCanopy, fillCanopy, type BanyanRig } from "./tree-banyan-scene";
import { frameDistance } from "./tree-banyan-layout";
import { BANYAN_STAGE } from "./tree-banyan-label";
import { paintBanyan, type KnotTone } from "./tree-banyan-paint";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";
import { noop } from "lodash-es";

interface TreeKonig3DProps {
  readonly knots: KonigKnot[];
  /** Short marks drawn beside the knots the player may pick. */
  readonly marks: Record<string, string>;
  readonly tones: Record<string, KnotTone>;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

/** How far above the horizon the camera looks down on the banyan (radians), and how fast it re-frames. */
const ELEVATION = 0.26;
const EASE = 0.08;

const TREE_KONIG_3D_STAGE = {
  height: BANYAN_STAGE.height,
  fieldOfView: BANYAN_STAGE.fieldOfView,
  backgroundColor: "#14201a",
} as const;

const readKey = ({ userData: { knotId } }: THREE.Object3D) => (typeof knotId === "string" ? knotId : null);

/** The banyan in 3D: knots on twigs growing from an old trunk; the camera re-frames as the tree grows. */
export function TreeKonig3D({ knots, marks, tones, hint, tag, onPick }: TreeKonig3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rotation: { x: 0, y: -0.4 } });
  const rigRef = useRef<BanyanRig | null>(null);
  const canopyRef = useRef<THREE.Group | null>(null);
  /** Current camera distance; 0 until the first frame snaps it into place. */
  const distanceRef = useRef(0);
  /** Shared with the pick handler; refilled in place whenever the canopy is rebuilt. */
  const targetsRef = useRef<THREE.Object3D[]>([]);
  const dataRef = useRef({ knots, marks });
  const tonesRef = useRef(tones);
  const onPickRef = useRef(onPick);
  const setTonesRefCurrent = () => {
    tonesRef.current = tones;
  };
  useEffect(setTonesRefCurrent, [tones]);
  const setOnPickRefCurrent = () => {
    onPickRef.current = onPick;
  };
  useEffect(setOnPickRefCurrent, [onPick]);

  const rebuild = useCallback(() => {
    const canopy = canopyRef.current;
    if (!canopy) return;
    clearCanopy(canopy);
    const rig = fillCanopy(canopy, dataRef.current.knots, dataRef.current.marks);
    rigRef.current = rig;
    targetsRef.current.splice(0, targetsRef.current.length, ...rig.targets);
  }, []);
  const refreshCanopy = () => {
    dataRef.current = { knots, marks };
    rebuild();
  };

  useEffect(refreshCanopy, [knots, marks, rebuild]);

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      addBanyanLights(scene);
      const canopy = new THREE.Group();
      root.add(canopy);
      canopyRef.current = canopy;
      distanceRef.current = 0;
      rebuild();
      const onPickForOnPick = (id: string) => onPickRef.current(id);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: targetsRef.current,
        state: orbitRef.current,
        readKey: readKey,
        onHover: noop,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        canopyRef.current = null;
        rigRef.current = null;
      };
    },
    [rebuild]
  );

  /** Spins the tree about its own centre and eases the camera so the visible tree fills the frame. */
  const handleFrame = useCallback(({ root, camera }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rotation.y += 0.0016;
    root.rotation.set(orbit.rotation.x * 0.4, orbit.rotation.y, 0);
    const rig = rigRef.current;
    const canopy = canopyRef.current;
    if (rig && canopy) {
      const goal = new THREE.Vector3(-rig.frame.centerX, -rig.frame.centerY, -rig.frame.centerZ);
      const distance = frameDistance(rig.frame, BANYAN_STAGE.fieldOfView, camera.aspect);
      const shouldSnap = distanceRef.current === 0;
      canopy.position.lerp(goal, shouldSnap ? 1 : EASE);
      distanceRef.current = shouldSnap ? distance : distanceRef.current + (distance - distanceRef.current) * EASE;
      camera.position.set(0, Math.sin(ELEVATION) * distanceRef.current, Math.cos(ELEVATION) * distanceRef.current);
      camera.lookAt(0, 0, 0);
    }
    paintBanyan(rig, tonesRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...TREE_KONIG_3D_STAGE} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
