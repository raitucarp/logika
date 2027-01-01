"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { match, P } from "ts-pattern";
import { PiTimerDuotone } from "react-icons/pi";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { coverImage, heading, surface } from "@/components/ui/recipes";
import type { ImagerySteps } from "./useImageryTimer";
import { guidedImagery as guidedImageryStyles } from "./GuidedImageryFormat.styles";
import { constant } from "lodash-es";
import { Box, Paragraph, PlainButton, SectionHeading, Span } from "@/components/ui/Blocks";
import { TopicImage } from "@/components/preview/TopicImage";

const ui = formatsUi.guidedImagery;
/** One step fades out before the next takes its place. */
const PRESENCE_MODE = "wait";
const STEP_MOTION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
} as const;
const CLASS_NAMES = {
  image: coverImage(),
  heading: "text-white",
  title: heading({ level: "title", spacing: "tight" }),
  timerIcon: "h-4 w-4 text-amber-300",
  body: "space-y-6 p-6 sm:p-10",
  cues: "grid grid-cols-1 gap-4 sm:grid-cols-2",
  cue: surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-xs leading-relaxed" }),
  sensoryLabel: guidedImageryStyles.cueLabel({ tone: "gold" }),
  anchorLabel: guidedImageryStyles.cueLabel({ tone: "primary" }),
} as const;

type ImageryStepContent = ImagerySteps[number];

/** Pause while running, repeat once it has run out, otherwise start. */
const timerLabelOf = (isRunning: boolean, secondsLeft: number) =>
  match({ isRunning, secondsLeft })
    .with({ isRunning: true }, constant(`${ui.timerPausePrefix}${secondsLeft}${ui.timerUnit})`))
    .with({ secondsLeft: 0 }, constant(ui.timerRepeatLabel))
    .with({ secondsLeft: P.number }, constant(`${ui.timerStartPrefix}${secondsLeft}${ui.timerUnit}`))
    .exhaustive();

interface StepSceneProps {
  readonly step: ImageryStepContent;
  readonly stepCount: number;
  readonly fallbackImage: string;
  readonly secondsLeft: number;
  readonly isRunning: boolean;
  readonly onToggleTimer: () => void;
}

/** The step's picture with its name and countdown on top. */
export function StepScene({ step, stepCount, fallbackImage, secondsLeft, isRunning, onToggleTimer }: StepSceneProps) {
  const { image, title, stepNumber } = step;
  const sceneImage = image || fallbackImage;
  const timerLabel = timerLabelOf(isRunning, secondsLeft);
  return (
    <Box className={guidedImageryStyles.media()}>
      <TopicImage source={sceneImage} fallbackAlt={title} className={CLASS_NAMES.image} />
      <Box className={guidedImageryStyles.overlay()}>
        <Box className={CLASS_NAMES.heading}>
          <Span className={guidedImageryStyles.stage()}>
            {ui.stagePrefix} {stepNumber} {ui.stageMiddle} {stepCount}
          </Span>
          <SectionHeading className={CLASS_NAMES.title}>{title}</SectionHeading>
        </Box>
        <PlainButton onPress={onToggleTimer} className={guidedImageryStyles.timer()}>
          <PiTimerDuotone className={CLASS_NAMES.timerIcon} />
          {timerLabel}
        </PlainButton>
      </Box>
    </Box>
  );
}

interface CueProps {
  readonly label: string;
  readonly labelClassName: string;
  readonly cue: string;
}

const Cue = ({ label, labelClassName, cue }: CueProps) => (
  <div className={CLASS_NAMES.cue}>
    <strong className={labelClassName}>{label}</strong>
    <RichMathText text={cue} />
  </div>
);

interface StepWordsProps {
  readonly step: ImageryStepContent;
  /** The buttons that move between steps; they fade with the words. */
  readonly children: React.ReactNode;
}

/** What to imagine, what to sense, and the idea it stands for. */
export const StepWords = ({ step, children }: StepWordsProps) => (
  <AnimatePresence mode={PRESENCE_MODE}>
    <motion.div key={step.stepNumber} {...STEP_MOTION} className={CLASS_NAMES.body}>
      <Paragraph className={guidedImageryStyles.prompt()}>
        <RichMathText text={step.prompt} />
      </Paragraph>
      <Box className={CLASS_NAMES.cues}>
        <Cue label={ui.sensoryHeading} labelClassName={CLASS_NAMES.sensoryLabel} cue={step.sensoryCue} />
        <Cue label={ui.anchorHeading} labelClassName={CLASS_NAMES.anchorLabel} cue={step.conceptAnchor} />
      </Box>
      {children}
    </motion.div>
  </AnimatePresence>
);
