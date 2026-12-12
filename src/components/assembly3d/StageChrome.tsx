"use client";

import React from "react";
import { PiArrowsClockwiseBold, PiCrosshairBold, PiHandGrabbingDuotone, PiSparkleFill } from "react-icons/pi";
import formatsUi from "@/data/copy/formats-ui.json";
import { STAGE_TITLES, type AssemblyVariant } from "./types";
import { stageChrome as s } from "./StageChrome.styles";

interface StageChromeProps {
  variant: AssemblyVariant;
  stageTitle?: string;
  assembledSteps: number;
  totalSteps: number;
  autoSpin: boolean;
  onToggleSpin: () => void;
  onResetCamera: () => void;
  snapBanner: string | null;
  holdingLabel: string | null;
  hudText: string;
  mountRef: React.RefObject<HTMLDivElement | null>;
}

export function StageChrome({
  variant,
  stageTitle,
  assembledSteps,
  totalSteps,
  autoSpin,
  onToggleSpin,
  onResetCamera,
  snapBanner,
  holdingLabel,
  hudText,
  mountRef,
}: StageChromeProps) {
  const ui = formatsUi.assembly;
  return (
    <div className={s.frame()}>
      <div className={s.toolbar()}>
        <div className={s.title()}>
          <PiHandGrabbingDuotone className="h-4 w-4" />
          <span>{stageTitle ?? STAGE_TITLES[variant]}</span>
          <span className={s.counter()}>
            {assembledSteps}/{totalSteps} {ui.stageAssembledSuffix}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={onResetCamera} className={s.toolButton()}>
            <PiCrosshairBold className="h-3.5 w-3.5" /> {ui.stageResetCamera}
          </button>
          <button type="button" onClick={onToggleSpin} className={s.toolButton({ active: autoSpin })}>
            <PiArrowsClockwiseBold className="h-3.5 w-3.5" /> {autoSpin ? ui.stageSpinOn : ui.stageSpinOff}
          </button>
        </div>
      </div>

      <div className="relative">
        <div ref={mountRef} className={s.mount()} />
        {snapBanner && (
          <div className={s.snapBanner()}>
            <PiSparkleFill className="h-3.5 w-3.5 text-amber-300" />
            {snapBanner}
          </div>
        )}
        <div className={s.hud({ holding: Boolean(holdingLabel) })}>
          <PiHandGrabbingDuotone className="h-4 w-4 shrink-0 text-primary" />
          <span>{hudText}</span>
        </div>
      </div>
    </div>
  );
}
