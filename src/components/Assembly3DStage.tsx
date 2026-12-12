"use client";

import React, { useEffect, useRef, useState } from "react";
import { find } from "lodash-es";
import { match } from "ts-pattern";
import type * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { AssemblyPart3D } from "@/data/topic-schema";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import type { AssemblyVariant } from "./assembly3d/types";
import { createSharedPBRPack } from "./assembly3d/pbr-ceramic-water";
import { createStudioScene } from "./assembly3d/scene-setup";
import { buildSpiceTrayDiorama } from "./assembly3d/diorama-spice-tray";
import { buildLotusNestDiorama } from "./assembly3d/diorama-lotus-nest";
import { buildBambooBeadsDiorama } from "./assembly3d/diorama-bamboo-beads";
import { buildTwinPondsDiorama } from "./assembly3d/diorama-twin-ponds";
import { buildCoordinateBridgeDiorama } from "./assembly3d/diorama-coordinate-bridge";
import { buildMirrorVortexDiorama } from "./assembly3d/diorama-mirror-vortex";
import { buildThreeObjectionsDiorama } from "./assembly3d/diorama-three-objections";
import { buildWovenMatDiorama } from "./assembly3d/diorama-woven-mat";
import { buildSevenBadgesDiorama } from "./assembly3d/diorama-seven-badges";
import { buildSteppedTerraceDiorama } from "./assembly3d/diorama-stepped-terrace";
import { buildKinVillageDiorama } from "./assembly3d/diorama-kin-village";
import { buildSpiceHarborDiorama } from "./assembly3d/diorama-spice-harbor";
import { buildBanyanLineageDiorama } from "./assembly3d/diorama-banyan-lineage";
import { buildRelationLoomDiorama } from "./assembly3d/diorama-relation-loom";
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
  const [hudText, setHudText] = useState(assembly3dCopy.hud.idleHint);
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

    const buildDiorama = match(variant)
      .with("spice-tray", () => buildSpiceTrayDiorama)
      .with("lotus-nest", () => buildLotusNestDiorama)
      .with("bamboo-beads", () => buildBambooBeadsDiorama)
      .with("twin-ponds", () => buildTwinPondsDiorama)
      .with("coordinate-bridge", () => buildCoordinateBridgeDiorama)
      .with("mirror-vortex", () => buildMirrorVortexDiorama)
      .with("three-objections", () => buildThreeObjectionsDiorama)
      .with("woven-mat", () => buildWovenMatDiorama)
      .with("seven-badges", () => buildSevenBadgesDiorama)
      .with("stepped-terrace", () => buildSteppedTerraceDiorama)
      .with("kin-village", () => buildKinVillageDiorama)
      .with("spice-harbor", () => buildSpiceHarborDiorama)
      .with("banyan-lineage", () => buildBanyanLineageDiorama)
      .with("relation-loom", () => buildRelationLoomDiorama)
      .exhaustive();
    buildDiorama(studio.root, pbr, studio.registerPart);

    const overrides = parts3dRef.current ?? [];
    const parts = studio.collectParts().map((p) => {
      const override = find(overrides, { stepNumber: p.stepNumber });
      return override ? { ...p, label: override.label } : p;
    });

    const detach = attachAssemblyController({
      el,
      ...studio,
      parts,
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
