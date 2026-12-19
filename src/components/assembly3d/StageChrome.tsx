"use client";

import type { RefObject } from "react";
import { PiArrowsClockwiseBold, PiCrosshairBold, PiHandGrabbingDuotone, PiSparkleFill } from "react-icons/pi";
import formatsUi from "@/data/copy/formats-ui.json";
import { STAGE_TITLES, type AssemblyVariant } from "./types";
import { stageChrome as s } from "./StageChrome.styles";

const { assembly: ui } = formatsUi;

interface StageChromeProps {
  readonly variant: AssemblyVariant;
  readonly stageTitle?: string;
  readonly assembledSteps: number;
  readonly totalSteps: number;
  readonly isAutoSpinning: boolean;
  readonly onToggleSpin: () => void;
  readonly onResetCamera: () => void;
  readonly snapBanner: string | null;
  readonly holdingLabel: string | null;
  readonly hudText: string;
  readonly mountRef: RefObject<HTMLDivElement | null>;
}

function SnapBanner({ snapBanner }: Pick<StageChromeProps, "snapBanner">) {
  if (!snapBanner) return null;
  return (
    <div className={s.snapBanner()}>
      <PiSparkleFill className="h-3.5 w-3.5 text-amber-300" />
      {snapBanner}
    </div>
  );
}

export function StageChrome({
  variant,
  stageTitle,
  assembledSteps,
  totalSteps,
  isAutoSpinning,
  onToggleSpin,
  onResetCamera,
  snapBanner,
  holdingLabel,
  hudText,
  mountRef,
}: StageChromeProps) {
  const title = stageTitle ?? STAGE_TITLES[variant];
  const spinLabel = isAutoSpinning ? ui.stageSpinOn : ui.stageSpinOff;
  const spinButtonClass = s.toolButton({ active: isAutoSpinning });
  const isHolding = Boolean(holdingLabel);
  const hudClass = s.hud({ holding: isHolding });
  return (
    <div className={s.frame()}>
      <div className={s.toolbar()}>
        <div className={s.title()}>
          <PiHandGrabbingDuotone className="h-4 w-4" />
          <span>{title}</span>
          <span className={s.counter()}>
            {assembledSteps}/{totalSteps} {ui.stageAssembledSuffix}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={onResetCamera} className={s.toolButton()}>
            <PiCrosshairBold className="h-3.5 w-3.5" /> {ui.stageResetCamera}
          </button>
          <button type="button" onClick={onToggleSpin} className={spinButtonClass}>
            <PiArrowsClockwiseBold className="h-3.5 w-3.5" /> {spinLabel}
          </button>
        </div>
      </div>

      <div className="relative">
        <div ref={mountRef} className={s.mount()} />
        <SnapBanner snapBanner={snapBanner} />
        <div className={hudClass}>
          <PiHandGrabbingDuotone className="h-4 w-4 shrink-0 text-primary" />
          <span>{hudText}</span>
        </div>
      </div>
    </div>
  );
}
