"use client";

import React from "react";
import { GiThirdEye } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { container, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { StepScene, StepWords } from "./ImageryStep";
import { useImageryTimer } from "./useImageryTimer";
import { guidedImagery as s } from "./GuidedImageryFormat.styles";

const ui = formatsUi.guidedImagery;
const CLASS_NAMES = {
  root: container({ width: "4xl", pad: "top" }),
  header: "mx-auto mb-8 max-w-2xl text-center",
  eyebrow: eyebrow({ tone: "secondary" }),
  title: heading({ level: "format", spacing: "normal" }),
  intro: text({ leading: "none", className: "mt-2" }),
  stage: surface({ radius: "hero", clip: true }),
  nextButton: s.navButton({ variant: "primary" }),
  position: "font-mono-code text-xs text-ink-muted",
} as const;

type GuidedImagery = TopicContent["guidedImagery"];

const ImageryHeader = ({ title, intro }: Pick<GuidedImagery, "title" | "intro">) => (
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
  readonly stepIdx: number;
  readonly stepCount: number;
  readonly onGoTo: (stepIdx: number) => void;
}

/** Back, where the reader is, and on; each end switches its button off. */
function StepTurns({ stepIdx, stepCount, onGoTo }: StepTurnsProps) {
  const lastStepIdx = stepCount - 1;
  const isFirstStep = stepIdx === 0;
  const isLastStep = stepIdx === lastStepIdx;
  const goBack = () => onGoTo(Math.max(0, stepIdx - 1));
  const goForward = () => onGoTo(Math.min(lastStepIdx, stepIdx + 1));
  return (
    <div className={s.nav()}>
      <button type={BUTTON_TYPE} disabled={isFirstStep} onClick={goBack} className={s.navButton()}>
        {ui.prevLabel}
      </button>
      <span className={CLASS_NAMES.position}>
        {stepIdx + 1} / {stepCount}
      </span>
      <button type={BUTTON_TYPE} disabled={isLastStep} onClick={goForward} className={CLASS_NAMES.nextButton}>
        {ui.nextLabel}
      </button>
    </div>
  );
}

/** The topic as a guided daydream: one scene at a time, each with its own countdown. */
export function GuidedImageryFormat({ topic: { slug, guidedImagery } }: { readonly topic: TopicContent }) {
  const { title, intro, steps } = guidedImagery;
  const { stepIdx, step, secondsLeft, isRunning, goToStep, toggleTimer } = useImageryTimer(steps);
  const stepCount = steps.length;
  const fallbackImage = steps.find(({ image }) => image)?.image || `/images/${slug}/guided-1.webp`;

  return (
    <article className={CLASS_NAMES.root}>
      <ImageryHeader title={title} intro={intro} />
      <div className={CLASS_NAMES.stage}>
        <StepScene
          step={step}
          stepCount={stepCount}
          fallbackImage={fallbackImage}
          secondsLeft={secondsLeft}
          isRunning={isRunning}
          onToggleTimer={toggleTimer}
        />
        <StepWords step={step}>
          <StepTurns stepIdx={stepIdx} stepCount={stepCount} onGoTo={goToStep} />
        </StepWords>
      </div>
    </article>
  );
}
