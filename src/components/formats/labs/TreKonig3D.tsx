"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import type { KonigKnot } from "./tre-konig-math";
import { addBanyanLights, clearCanopy, fillCanopy, type BanyanRig } from "./tre-banyan-scene";
import { frameDistance } from "./tre-banyan-layout";
import { BANYAN_STAGE } from "./tre-banyan-label";
import { paintBanyan, type KnotTone } from "./tre-banyan-paint";
import { attachOrbitPick, createOrbitState } from "./three-orbit-pick";
import { lab } from "./lab.styles";

interface TreKonig3DProps {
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

/** The banyan in 3D: knots on twigs growing from an old trunk; the camera re-frames as the tree grows. */
export function TreKonig3D({ knots, marks, tones, hint, tag, onPick }: TreKonig3DProps) {
  const orbitRef = useRef({ ...createOrbitState(), rot: { x: 0, y: -0.4 } });
  const rigRef = useRef<BanyanRig | null>(null);
  const canopyRef = useRef<THREE.Group | null>(null);
  /** Current camera distance; 0 until the first frame snaps it into place. */
  const distRef = useRef(0);
  /** Shared with the pick handler; refilled in place whenever the canopy is rebuilt. */
  const targetsRef = useRef<THREE.Object3D[]>([]);
  const dataRef = useRef({ knots, marks });
  const tonesRef = useRef(tones);
  const onPickRef = useRef(onPick);
  useEffect(() => { tonesRef.current = tones; }, [tones]);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  const rebuild = useCallback(() => {
    const canopy = canopyRef.current;
    if (!canopy) return;
    clearCanopy(canopy);
    const rig = fillCanopy(canopy, dataRef.current.knots, dataRef.current.marks);
    rigRef.current = rig;
    targetsRef.current.splice(0, targetsRef.current.length, ...rig.targets);
  }, []);

  useEffect(() => {
    dataRef.current = { knots, marks };
    rebuild();
  }, [knots, marks, rebuild]);

  const handleSetup = useCallback(
    ({ scene, camera, root, domElement }: ThreeStageContext) => {
      addBanyanLights(scene);
      const canopy = new THREE.Group();
      root.add(canopy);
      canopyRef.current = canopy;
      distRef.current = 0;
      rebuild();
      const detach = attachOrbitPick<string>({
        domElement,
        camera,
        targets: targetsRef.current,
        state: orbitRef.current,
        readKey: ({ userData: { knotId } }: THREE.Object3D) => (typeof knotId === "string" ? knotId : null),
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

  /** Spins the tree about its own centre and eases the camera so the visible tree fills the frame. */
  const handleFrame = useCallback(({ root, camera }: ThreeStageContext, elapsed: number) => {
    const orbit = orbitRef.current;
    if (!orbit.drag.active) orbit.rot.y += 0.0016;
    root.rotation.set(orbit.rot.x * 0.4, orbit.rot.y, 0);
    const rig = rigRef.current;
    const canopy = canopyRef.current;
    if (rig && canopy) {
      const goal = new THREE.Vector3(-rig.frame.cx, -rig.frame.cy, -rig.frame.cz);
      const dist = frameDistance(rig.frame, BANYAN_STAGE.fov, camera.aspect);
      const shouldSnap = distRef.current === 0;
      canopy.position.lerp(goal, shouldSnap ? 1 : EASE);
      distRef.current = shouldSnap ? dist : distRef.current + (dist - distRef.current) * EASE;
      camera.position.set(0, Math.sin(ELEVATION) * distRef.current, Math.cos(ELEVATION) * distRef.current);
      camera.lookAt(0, 0, 0);
    }
    paintBanyan(rig, tonesRef.current, elapsed);
  }, []);

  const tagCaption = tag !== null ? <span className={lab.stageCaption({ tone: "amber" })}>{tag}</span> : null;
  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas
        height={BANYAN_STAGE.height}
        fov={BANYAN_STAGE.fov}
        backgroundColor="#14201a"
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
