"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import type { KonigKnot } from "./tre-konig-math";
import { addBanyanLights, buildBanyanBase, clearCanopy, fillCanopy, type BanyanRig } from "./tre-banyan-scene";
import { paintBanyan, type KnotTone } from "./tre-banyan-paint";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface TreKonig3DProps {
  knots: KonigKnot[];
  tags: Record<string, string>;
  tones: Record<string, KnotTone>;
  hint: string;
  tag: string | null;
  onPick: (id: string) => void;
}

/** The banyan in 3D: knots on twigs growing from the old trunk; every generation is shorter than the last. */
export function TreKonig3D({ knots, tags, tones, hint, tag, onPick }: TreKonig3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rot: { x: 0.12, y: -0.4 } });
  const rigRef = useRef<BanyanRig | null>(null);
  const canopyRef = useRef<THREE.Group | null>(null);
  /** Shared with the pick handler; refilled in place whenever the canopy is rebuilt. */
  const targetsRef = useRef<THREE.Object3D[]>([]);
  const dataRef = useRef({ knots, tags });
  const tonesRef = useRef(tones);
  const onPickRef = useRef(onPick);
  useEffect(() => { tonesRef.current = tones; }, [tones]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const rebuild = useCallback(() => {
    const canopy = canopyRef.current;
    if (!canopy) return;
    clearCanopy(canopy);
    const rig = fillCanopy(canopy, dataRef.current.knots, dataRef.current.tags);
    rigRef.current = rig;
    targetsRef.current.splice(0, targetsRef.current.length, ...rig.targets);
  }, []);

  useEffect(() => {
    dataRef.current = { knots, tags };
    rebuild();
  }, [knots, tags, rebuild]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      addBanyanLights(scene);
      buildBanyanBase(root);
      const canopy = new THREE.Group();
      root.add(canopy);
      canopyRef.current = canopy;
      rebuild();
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: targetsRef.current,
        state: orbitRef.current,
        readKey: (obj: THREE.Object3D) => (typeof obj.userData.knotId === "string" ? (obj.userData.knotId as string) : null),
        onHover: () => undefined,
        onPick: (id) => onPickRef.current(id),
      });
      return () => {
        detach();
        canopyRef.current = null;
        rigRef.current = null;
      };
    },
    [rebuild]
  );

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rot.y += 0.0016;
    root.rotation.set(orbit.rot.x, orbit.rot.y, 0);
    paintBanyan(rigRef.current, tonesRef.current, elapsed);
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={400}
        fov={40}
        backgroundColor="#14201a"
        cameraPosition={[0, 2.7, 8.2]}
        lookAt={[0, 1.9, 0]}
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
