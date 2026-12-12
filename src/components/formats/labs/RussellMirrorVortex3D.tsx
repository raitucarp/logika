"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { RichMathText } from "@/components/RichMathText";
import { ThreeStageCanvas, type ThreeStageContext } from "@/components/three/ThreeStageCanvas";
import { buildVortexScene, stepVortex, type VortexMode, type VortexRig } from "./russell-vortex-scene";
import { lab } from "./lab.styles";

interface RussellMirrorVortex3DProps {
  mode: VortexMode;
  hint: string;
  tag: string;
}

/** Two facing mirrors, a gold ring standing for R, and an orb "R" that tries to settle in or out of it. */
export function RussellMirrorVortex3D({ mode, hint, tag }: RussellMirrorVortex3DProps) {
  const modeRef = useRef<VortexMode>(mode);
  const rigRef = useRef<VortexRig | null>(null);
  const dragRef = useRef({ active: false, lastX: 0, yaw: 0 });
  useEffect(() => { modeRef.current = mode; }, [mode]);

  const handleSetup = useCallback(({ scene, root, renderer, domElement }: ThreeStageContext) => {
    domElement.style.touchAction = "none";
    domElement.style.cursor = "grab";
    const { rig, dispose } = buildVortexScene(scene, root, renderer);
    rigRef.current = rig;

    const onDown = (e: PointerEvent) => {
      dragRef.current = { ...dragRef.current, active: true, lastX: e.clientX };
      domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const yaw = dragRef.current.yaw + (e.clientX - dragRef.current.lastX) * 0.008;
      dragRef.current = { ...dragRef.current, lastX: e.clientX, yaw: Math.max(-0.7, Math.min(0.7, yaw)) };
    };
    const onUp = (e: PointerEvent) => {
      dragRef.current = { ...dragRef.current, active: false };
      try { domElement.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    };
    const evs: [keyof HTMLElementEventMap, (e: PointerEvent) => void][] = [
      ["pointerdown", onDown], ["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onUp],
    ];
    evs.forEach(([ev, fn]) => domElement.addEventListener(ev, fn as EventListener));
    return () => {
      evs.forEach(([ev, fn]) => domElement.removeEventListener(ev, fn as EventListener));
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
      <ThreeStageCanvas
        height={320}
        fov={42}
        backgroundColor="#0f1420"
        cameraPosition={[0, 0.9, 7.6]}
        onSetup={handleSetup}
        onFrame={handleFrame}
      />
      <div className={lab.stageOverlay()}>
        <span className={lab.stageCaption()}>{hint}</span>
        <span className={lab.stageCaption({ tone: "amber" })}><RichMathText text={tag} /></span>
      </div>
    </div>
  );
}
