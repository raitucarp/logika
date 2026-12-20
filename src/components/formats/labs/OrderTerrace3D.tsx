"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { map, noop } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import type { PosetNode } from "./order-poset-families";
import { buildTerraceScene, type TerraceRig } from "./order-terrace-scene";
import { paintTerrace, type TerraceTones } from "./order-terrace-paint";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { StageCaptions } from "./StageCaptions";
import { lab } from "./lab.styles";

interface OrderTerrace3DProps {
  readonly sceneKey: string;
  readonly layers: PosetNode[][];
  readonly lines: [string, string][];
  readonly tones: TerraceTones;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

const ORDER_TERRACE_3D_STAGE = {
  height: 380,
  fieldOfView: 40,
  backgroundColor: "#16211c",
  cameraPosition: [0, 3.6, 7.4],
  lookAt: [0, 0.8, 0],
} as const;

const readKey = ({ userData: { stoneId } }: THREE.Object3D) => (typeof stoneId === "string" ? stoneId : null);

/** The punden berundak in 3D: one stupa per member, higher tiers for higher members, stairways for direct steps. */
export function OrderTerrace3D({ sceneKey, layers, lines, tones, hint, tag, onPick }: OrderTerrace3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rotation: { x: 0.22, y: -0.35 } });
  const rigRef = useRef<TerraceRig | null>(null);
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

  const handleSetup = useCallback(
    ({ scene, camera, root, canvasElement }: ThreeStageContext) => {
      const rig = buildTerraceScene(scene, root, layers, lines);
      rigRef.current = rig;
      const onPickForOnPick = (id: string) => onPickRef.current(id);
      const detach = attachOrbitPick<string>({
        canvasElement,
        camera,
        targets: map(rig.stones, "body"),
        state: orbitRef.current,
        readKey: readKey,
        onHover: noop,
        onPick: onPickForOnPick,
      });
      return () => {
        detach();
        rigRef.current = null;
      };
    },
    // Colours are read from a ref, so picking a stone never rebuilds the sanctuary.
    [layers, lines]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rotation.y += Math.sin(elapsed * 0.25) * 0.0012;
    root.rotation.set(orbit.rotation.x, orbit.rotation.y, 0);
    paintTerrace(rigRef.current, tonesRef.current, elapsed);
  }, []);
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        {...ORDER_TERRACE_3D_STAGE}
        dependencies={[sceneKey]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <StageCaptions hint={hint} tag={tag} />
      </div>
    </div>
  );
}
