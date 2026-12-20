"use client";

import { useState } from "react";
import type { AssemblyPart3D } from "@/data/topic-schema";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import type { AssemblyVariant } from "./assembly3d/types";
import { useAssemblyStudio } from "./assembly3d/use-assembly-studio";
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

const { hud } = assembly3dCopy;
const NO_CHECKED_STEPS: number[] = [];

export function Assembly3DStage({
  assembledSteps,
  totalSteps,
  variant,
  stageTitle,
  parts3d,
  checkedSteps = NO_CHECKED_STEPS,
  onToggleStep,
}: Assembly3DStageProps) {
  const [isAutoSpinning, setAutoSpinning] = useState(false);
  const [sceneHint, setHudText] = useState(hud.idleHint);
  const [holdingLabel, setHoldingLabel] = useState<string | null>(null);
  const [snapBanner, setSnapBanner] = useState<string | null>(null);
  const { mountRef, isSceneReady, resetCamera } = useAssemblyStudio({
    variant,
    parts3d,
    checkedSteps,
    onToggleStep,
    isAutoSpinning,
    setHudText,
    setHoldingLabel,
    setSnapBanner,
  });
  const hudText = isSceneReady ? sceneHint : hud.preparing;

  const resetView = () => {
    trackActivity("camera_reset");
    resetCamera();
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
      onResetCamera={resetView}
      snapBanner={snapBanner}
      holdingLabel={holdingLabel}
      hudText={hudText}
      mountRef={mountRef}
    />
  );
}
