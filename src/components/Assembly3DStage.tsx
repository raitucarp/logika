"use client";

import React, { useEffect, useRef, useState } from "react";
import { find } from "lodash-es";
import type * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { AssemblyPart3D } from "@/data/topic-schema";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import type { AssemblyVariant } from "./assembly3d/types";
import { createSharedSurfacePack } from "./assembly3d/surface-ceramic-water";
import { createStudioScene } from "./assembly3d/scene-setup";
import { DIORAMA_BUILDERS } from "./assembly3d/diorama-registry";
import { attachAssemblyController } from "./assembly3d/raycast-controller";
import { trackActivity } from "@/lib/analytics/activity";
import { StageChrome } from "./assembly3d/StageChrome";

export type { AssemblyVariant };

interface Assembly3DStageProps {
  readonly assembledSteps: number;
  readonly totalSteps: number;
  readonly variant: AssemblyVariant;
  readonly stageTitle?: string;
  readonly parts3d?: AssemblyPart3D[];
  readonly checkedSteps?: number[];
  readonly onToggleStep?: (stepNumber: number) => void;
}

const HOME_CAMERA_POSITION = [5.2, 4.4, 5.8] as const;
const HOME_CAMERA_TARGET = [0, 0.25, 0] as const;
const NO_CHECKED_STEPS: number[] = [];

/** A ref that always holds the newest value, for the long-lived scene to read. */
function useLatestRef<Value>(value: Value) {
  const valueRef = useRef(value);
  const setValueRefCurrent = () => {
    valueRef.current = value;
  };
  useEffect(setValueRefCurrent, [value]);
  return valueRef;
}

type StudioPart = ReturnType<ReturnType<typeof createStudioScene>["collectParts"]>[number];

/** The topic may rename a part (by step number) to suit its story. */
const withTopicLabel = (labelOverrides: readonly AssemblyPart3D[]) => (studioPart: StudioPart) => {
  const labelOverride = find(labelOverrides, { stepNumber: studioPart.stepNumber });
  return labelOverride ? { ...studioPart, label: labelOverride.label } : studioPart;
};

export function Assembly3DStage({
  assembledSteps,
  totalSteps,
  variant,
  stageTitle,
  parts3d,
  checkedSteps = NO_CHECKED_STEPS,
  onToggleStep,
}: Assembly3DStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [isAutoSpinning, setAutoSpinning] = useState(false);
  const [hudText, setHudText] = useState(assembly3dCopy.hud.idleHint);
  const [holdingLabel, setHoldingLabel] = useState<string | null>(null);
  const [snapBanner, setSnapBanner] = useState<string | null>(null);

  const checkedRef = useLatestRef<number[]>(checkedSteps);
  const onToggleRef = useLatestRef(onToggleStep);
  const parts3dRef = useLatestRef(parts3d);
  const autoSpinRef = useLatestRef(isAutoSpinning);
  const buildAssemblyStudio = () => {
    const { current: mountElement } = mountRef;
    if (!mountElement) return;

    const studio = createStudioScene(mountElement, checkedRef);
    const { camera, controls, root, registerPart, collectParts } = studio;
    cameraRef.current = camera;
    controlsRef.current = controls;
    const surface = createSharedSurfacePack();

    const buildDiorama = DIORAMA_BUILDERS[variant];
    buildDiorama(root, surface, registerPart);

    const labelOverrides = parts3dRef.current ?? [];
    const parts = collectParts().map(withTopicLabel(labelOverrides));

    const detachController = attachAssemblyController({
      mountElement,
      ...studio,
      parts,
      surface,
      checkedRef,
      onToggleRef,
      autoSpinRef,
      setHudText,
      setHoldingLabel,
      setSnapBanner,
    });

    return () => {
      detachController();
      studio.dispose(surface);
    };
  };

  // The scene is built once per diorama; everything else reaches it through refs.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(buildAssemblyStudio, [variant]);

  const resetCamera = () => {
    trackActivity("camera_reset");
    const { current: camera } = cameraRef;
    const { current: controls } = controlsRef;
    if (!camera || !controls) return;
    camera.position.set(...HOME_CAMERA_POSITION);
    controls.target.set(...HOME_CAMERA_TARGET);
    controls.update();
  };
  const toggleSpin = () => {
    trackActivity(isAutoSpinning ? "spin_stop" : "spin_start");
    setAutoSpinning(!isAutoSpinning);
  };

  return (
    <StageChrome
      variant={variant}
      stageTitle={stageTitle}
      assembledSteps={assembledSteps}
      totalSteps={totalSteps}
      isAutoSpinning={isAutoSpinning}
      onToggleSpin={toggleSpin}
      onResetCamera={resetCamera}
      snapBanner={snapBanner}
      holdingLabel={holdingLabel}
      hudText={hudText}
      mountRef={mountRef}
    />
  );
}
