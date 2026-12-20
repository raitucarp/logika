"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { RichMathText } from "@/components/RichMathText";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildVortexScene, stepVortex, type VortexMode, type VortexRig } from "./russell-vortex-scene";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { listenToPointer } from "./pointer-listeners";

interface RussellMirrorVortex3DProps {
  readonly mode: VortexMode;
  readonly hint: string;
  readonly tag: string;
}

const RUSSELL_MIRROR_VORTEX3_D_STAGE = { height: 320, fov: 42, backgroundColor: "#0f1420", cameraPosition: [0, 0.9, 7.6] } as const;

/** Two facing mirrors, a gold ring standing for R, and an orb "R" that tries to settle in or out of it. */
export function RussellMirrorVortex3D({ mode, hint, tag }: RussellMirrorVortex3DProps) {
  const modeRef = useRef<VortexMode>(mode);
  const rigRef = useRef<VortexRig | null>(null);
  const dragRef = useRef({ active: false, lastX: 0, yaw: 0 });
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const handleSetup = useCallback(({ scene, root, renderer, domElement }: ThreeStageContext) => {
    domElement.style.touchAction = "none";
    domElement.style.cursor = "grab";
    const { rig, dispose } = buildVortexScene(scene, root, renderer);
    rigRef.current = rig;

    const onDown = ({ clientX, pointerId }: PointerEvent) => {
      dragRef.current = { ...dragRef.current, active: true, lastX: clientX };
      domElement.setPointerCapture(pointerId);
    };
    const onMove = ({ clientX }: PointerEvent) => {
      if (!dragRef.current.active) return;
      const yaw = dragRef.current.yaw + (clientX - dragRef.current.lastX) * 0.008;
      dragRef.current = { ...dragRef.current, lastX: clientX, yaw: Math.max(-0.7, Math.min(0.7, yaw)) };
    };
    const onUp = ({ pointerId }: PointerEvent) => {
      dragRef.current = { ...dragRef.current, active: false };
      try {
        domElement.releasePointerCapture(pointerId);
      } catch {
        /* noop */
      }
    };
    const stopListening = listenToPointer(domElement, { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp });
    return () => {
      stopListening();
      rigRef.current = null;
      dispose();
    };
  }, []);

  const handleFrame = useCallback(({ root }: ThreeStageContext, elapsed: number) => {
    const rig = rigRef.current;
    if (!rig) return;
    stepVortex(rig, modeRef.current, elapsed);
    const drift = dragRef.current.active ? 0 : Math.sin(elapsed * 0.4) * 0.12;
    root.rotation.y += (dragRef.current.yaw + drift - root.rotation.y) * 0.08;
  }, []);

  return (
    <div className={lab.stageFrame()}>
      <ThreeStageCanvas {...RUSSELL_MIRROR_VORTEX3_D_STAGE} onSetup={handleSetup} onFrame={handleFrame} />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        <span className={LAB_LOOKS.stageTag}>
          <RichMathText text={tag} />
        </span>
      </div>
    </div>
  );
}
