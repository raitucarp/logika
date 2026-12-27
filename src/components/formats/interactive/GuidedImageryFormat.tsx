"use client";

import React from "react";
import { GiThirdEye } from "react-icons/gi";
import type { TopicContent, TopicFor } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { container, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { StepScene, StepWords } from "./ImageryStep";
import { useImageryTimer } from "./useImageryTimer";
import { guidedImagery as guidedImageryStyles } from "./GuidedImageryFormat.styles";
import type { GuidedImageryStep } from "@/data/schema/format-items";
import { find } from "lodash-es";
import { Article, Box } from "@/components/ui/Blocks";

const ui = formatsUi.guidedImagery;
const CLASS_NAMES = {
  root: container({ width: "4xl", pad: "top" }),
  header: "mx-auto mb-8 max-w-2xl text-center",
  eyebrow: eyebrow({ tone: "secondary" }),
  title: heading({ level: "format", spacing: "normal" }),
  intro: text({ leading: "none", className: "mt-2" }),
  stage: surface({ radius: "hero", clip: true }),
  nextButton: guidedImageryStyles.navigationButton({ variant: "primary" }),
  position: "font-mono-code text-xs text-ink-muted",
} as const;

type GuidedImagery = TopicContent["guidedImagery"];

type ImageryHeaderProps = Pick<GuidedImagery, "title" | "intro">;

const ImageryHeader = ({ title, intro }: ImageryHeaderProps) => (
  <header className={CLASS_NAMES.header}>
    <span className={CLASS_NAMES.eyebrow}>
      <GiThirdEye className={ICON_SIZES.md} /> {ui.eyebrow}
    </span>
    <h1 className={CLASS_NAMES.title}>{title}</h1>
    <p className={CLASS_NAMES.intro}>
      <RichMathText text={intro} />
    </p>
  </header>
);

interface StepTurnsProps {
  readonly stepIndex: number;
  readonly stepCount: number;
  readonly onGoTo: (stepIndex: number) => void;
}

/** Back, where the reader is, and on; each end switches its button off. */
function StepTurns({ stepIndex, stepCount, onGoTo }: StepTurnsProps) {
  const lastStepIndex = stepCount - 1;
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === lastStepIndex;
  const goBack = () => onGoTo(Math.max(0, stepIndex - 1));
  const goForward = () => onGoTo(Math.min(lastStepIndex, stepIndex + 1));
  return (
    <div className={guidedImageryStyles.nav()}>
      <button
        type={BUTTON_TYPE}
        disabled={isFirstStep}
        onClick={goBack}
        className={guidedImageryStyles.navigationButton()}
      >
        {ui.prevLabel}
      </button>
      <span className={CLASS_NAMES.position}>
        {stepIndex + 1} / {stepCount}
      </span>
      <button type={BUTTON_TYPE} disabled={isLastStep} onClick={goForward} className={CLASS_NAMES.nextButton}>
        {ui.nextLabel}
      </button>
    </div>
  );
}

const hasImage = ({ image }: GuidedImageryStep) => Boolean(image);

interface GuidedImageryFormatProps {
  readonly topic: TopicFor<"guidedImagery">;
}

/** The topic as a guided daydream: one scene at a time, each with its own countdown. */
export function GuidedImageryFormat({ topic: { slug, guidedImagery } }: GuidedImageryFormatProps) {
  const { title, intro, steps } = guidedImagery;
  const { stepIndex, step, secondsLeft, isRunning, goToStep, toggleTimer } = useImageryTimer(steps);
  const stepCount = steps.length;
  const fallbackImage = find(steps, hasImage)?.image || `/images/${slug}/guided-1.webp`;

  return (
    <Article className={CLASS_NAMES.root}>
      <ImageryHeader title={title} intro={intro} />
      <Box className={CLASS_NAMES.stage}>
        <StepScene
          step={step}
          stepCount={stepCount}
          fallbackImage={fallbackImage}
          secondsLeft={secondsLeft}
          isRunning={isRunning}
          onToggleTimer={toggleTimer}
        />
        <StepWords step={step}>
          <StepTurns stepIndex={stepIndex} stepCount={stepCount} onGoTo={goToStep} />
        </StepWords>
      </Box>
    </Article>
  );
}
