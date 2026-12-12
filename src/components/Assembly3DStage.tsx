"use client";

import React, { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { AssemblyPart3D } from "@/data/topic-schema";
import type { AssemblyVariant } from "./assembly3d/types";
import { createSharedPBRPack } from "./assembly3d/pbr-ceramic-water";
import { createStudioScene } from "./assembly3d/scene-setup";
import { buildSpiceTrayDiorama } from "./assembly3d/diorama-spice-tray";
import { buildLotusNestDiorama } from "./assembly3d/diorama-lotus-nest";
import { buildBambooBeadsDiorama } from "./assembly3d/diorama-bamboo-beads";
import { buildTwinPondsDiorama } from "./assembly3d/diorama-twin-ponds";
import { attachAssemblyController } from "./assembly3d/raycast-controller";
import { StageChrome } from "./assembly3d/StageChrome";

export type { AssemblyVariant };

interface Assembly3DStageProps {
  assembledSteps: number;
  totalSteps: number;
  variant: AssemblyVariant;
  stageTitle?: string;
  parts3d?: AssemblyPart3D[];
  checkedSteps?: number[];
  onToggleStep?: (stepNumber: number) => void;
}

export function Assembly3DStage({
  assembledSteps,
  totalSteps,
  variant,
  stageTitle,
  parts3d,
  checkedSteps = [],
  onToggleStep,
}: Assembly3DStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);
  const [hudText, setHudText] = useState(
    "Arahkan kursor ke bagian 3D, lalu seret ke cincin emas (atau klik) untuk merakit langsung!"
  );
  const [holdingLabel, setHoldingLabel] = useState<string | null>(null);
  const [snapBanner, setSnapBanner] = useState<string | null>(null);

  const checkedRef = useRef<number[]>(checkedSteps);
  const onToggleRef = useRef(onToggleStep);
  const parts3dRef = useRef(parts3d);

  useEffect(() => { checkedRef.current = checkedSteps; }, [checkedSteps]);
  useEffect(() => { onToggleRef.current = onToggleStep; }, [onToggleStep]);
  useEffect(() => { parts3dRef.current = parts3d; }, [parts3d]);
  useEffect(() => { autoSpinRef.current = autoSpin; }, [autoSpin]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const studio = createStudioScene(el, checkedRef);
    cameraRef.current = studio.camera;
    controlsRef.current = studio.controls;
    const pbr = createSharedPBRPack();

    if (variant === "spice-tray") buildSpiceTrayDiorama(studio.root, pbr, studio.registerPart);
    if (variant === "lotus-nest") buildLotusNestDiorama(studio.root, pbr, studio.registerPart);
    if (variant === "bamboo-beads") buildBambooBeadsDiorama(studio.root, pbr, studio.registerPart);
    if (variant === "twin-ponds") buildTwinPondsDiorama(studio.root, pbr, studio.registerPart);

    if (parts3dRef.current?.length) {
      for (const p of studio.parts) {
        const match = parts3dRef.current.find((item) => item.stepNumber === p.stepNumber);
        if (match) p.label = match.label;
      }
    }

    const detach = attachAssemblyController({
      el,
      ...studio,
      pbr,
      checkedRef,
      onToggleRef,
      autoSpinRef,
      setHudText,
      setHoldingLabel,
      setSnapBanner,
    });

    return () => {
      detach();
      studio.dispose(pbr);
    };
  }, [variant]);

  function resetCamera() {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(5.2, 4.4, 5.8);
      controlsRef.current.target.set(0, 0.25, 0);
      controlsRef.current.update();
    }
  }

  return (
    <StageChrome
      variant={variant}
      stageTitle={stageTitle}
      assembledSteps={assembledSteps}
      totalSteps={totalSteps}
      autoSpin={autoSpin}
      onToggleSpin={() => setAutoSpin((s) => !s)}
      onResetCamera={resetCamera}
      snapBanner={snapBanner}
      holdingLabel={holdingLabel}
      hudText={hudText}
      mountRef={mountRef}
    />
  );
}
