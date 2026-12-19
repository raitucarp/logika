"use client";

import React, { useCallback, useEffect, useRef } from "react";
import type * as THREE from "three";
import { map } from "lodash-es";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import type { PosetNode } from "./ord-poset-math";
import { buildTerraceScene, type TerraceRig } from "./ord-terrace-scene";
import { paintTerrace, type TerraceTones } from "./ord-terrace-paint";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface OrdTerrace3DProps {
  readonly sceneKey: string;
  readonly layers: PosetNode[][];
  readonly lines: [string, string][];
  readonly tones: TerraceTones;
  readonly hint: string;
  readonly tag: string | null;
  readonly onPick: (id: string) => void;
}

/** The punden berundak in 3D: one stupa per member, higher tiers for higher members, stairways for direct steps. */
export function OrdTerrace3D({ sceneKey, layers, lines, tones, hint, tag, onPick }: OrdTerrace3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rot: { x: 0.22, y: -0.35 } });
  const rigRef = useRef<TerraceRig | null>(null);
  const tonesRef = useRef(tones);
  const onPickRef = useRef(onPick);
  useEffect(() => { tonesRef.current = tones; }, [tones]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      const rig = buildTerraceScene(scene, root, layers, lines);
      rigRef.current = rig;
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: map(rig.stones, "body"),
        state: orbitRef.current,
        readKey: ({ userData: { stoneId } }: THREE.Object3D) => (typeof stoneId === "string" ? stoneId : null),
        onHover: () => undefined,
        onPick: (id) => onPickRef.current(id),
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
    if (!orbit.drag.active) orbit.rot.y += Math.sin(elapsed * 0.25) * 0.0012;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    paintTerrace(rigRef.current, tonesRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={380}
        fov={40}
        backgroundColor="#16211c"
        cameraPosition={[0, 3.6, 7.4]}
        lookAt={[0, 0.8, 0]}
        deps={[sceneKey]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        {tagCaption}
      </div>
    </div>
  );
}
