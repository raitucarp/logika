"use client";

import type { RefObject } from "react";
import { PiArrowsClockwiseBold, PiCrosshairBold, PiHandGrabbingDuotone, PiSparkleFill } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import formatsUi from "@/data/copy/formats-ui.json";
import { STAGE_TITLES, type AssemblyVariant } from "./types";
import { stageChrome as stageChromeStyles } from "./StageChrome.styles";

const { assembly: ui } = formatsUi;
const CLASS_NAMES = {
  snapIcon: "h-3.5 w-3.5 text-amber-300",
  tools: "flex items-center gap-1.5",
  stage: "relative",
  hudIcon: "h-4 w-4 shrink-0 text-primary",
} as const;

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
    <div className={stageChromeStyles.snapBanner()}>
      <PiSparkleFill className={CLASS_NAMES.snapIcon} />
      {snapBanner}
    </div>
  );
}

type StageTitleProps = Pick<StageChromeProps, "variant" | "stageTitle" | "assembledSteps" | "totalSteps">;

/** The object's name, with how many of its parts are in place. */
function StageTitle({ variant, stageTitle, assembledSteps, totalSteps }: StageTitleProps) {
  const title = stageTitle ?? STAGE_TITLES[variant];
  return (
    <div className={stageChromeStyles.title()}>
      <PiHandGrabbingDuotone className={ICON_SIZES.md} />
      <span>{title}</span>
      <span className={stageChromeStyles.counter()}>
        {assembledSteps}/{totalSteps} {ui.stageAssembledSuffix}
      </span>
    </div>
  );
}

type CameraToolsProps = Pick<StageChromeProps, "isAutoSpinning" | "onToggleSpin" | "onResetCamera">;

/** Back to the first view, and a slow turn on or off. */
function CameraTools({ isAutoSpinning, onToggleSpin, onResetCamera }: CameraToolsProps) {
  const spinLabel = isAutoSpinning ? ui.stageSpinOn : ui.stageSpinOff;
  const spinButtonClass = stageChromeStyles.toolButton({ active: isAutoSpinning });
  return (
    <div className={CLASS_NAMES.tools}>
      <button type={BUTTON_TYPE} onClick={onResetCamera} className={stageChromeStyles.toolButton()}>
        <PiCrosshairBold className={ICON_SIZES.sm} /> {ui.stageResetCamera}
      </button>
      <button type={BUTTON_TYPE} onClick={onToggleSpin} className={spinButtonClass}>
        <PiArrowsClockwiseBold className={ICON_SIZES.sm} /> {spinLabel}
      </button>
    </div>
  );
}

type StageHintProps = Pick<StageChromeProps, "holdingLabel" | "hudText">;

/** What to do next, or which part is in hand. */
function StageHint({ holdingLabel, hudText }: StageHintProps) {
  const isHolding = Boolean(holdingLabel);
  return (
    <div className={stageChromeStyles.hud({ holding: isHolding })}>
      <PiHandGrabbingDuotone className={CLASS_NAMES.hudIcon} />
      <span>{hudText}</span>
    </div>
  );
}

/** The frame around a 3D assembly: its title and camera tools above, its messages over the scene. */
export const StageChrome = ({ snapBanner, holdingLabel, hudText, mountRef, ...toolbar }: StageChromeProps) => (
  <div className={stageChromeStyles.frame()}>
    <div className={stageChromeStyles.toolbar()}>
      <StageTitle {...toolbar} />
      <CameraTools {...toolbar} />
    </div>

    <div className={CLASS_NAMES.stage}>
      <div ref={mountRef} className={stageChromeStyles.mount()} />
      <SnapBanner snapBanner={snapBanner} />
      <StageHint holdingLabel={holdingLabel} hudText={hudText} />
    </div>
  </div>
);
