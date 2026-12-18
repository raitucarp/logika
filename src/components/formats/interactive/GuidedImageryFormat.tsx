"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { match, P } from "ts-pattern";
import { GiThirdEye } from "react-icons/gi";
import { PiTimerDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { guidedImagery as s } from "./GuidedImageryFormat.styles";

const ui = formatsUi.guidedImagery;
const STEP_ENTER = { opacity: 0, y: 12 };
const STEP_SHOWN = { opacity: 1, y: 0 };
const STEP_LEAVING = { opacity: 0, y: -12 };
const CUE_CLASS_NAME = surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-xs leading-relaxed" });

type ImagerySteps = TopicContent["guidedImagery"]["steps"];

/** The current step and its countdown; moving to another step resets and stops the timer. */
function useImageryTimer(steps: ImagerySteps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = steps[stepIdx];
  const [secondsLeft, setSecondsLeft] = useState(step.durationSec);
  const [isRunning, setIsRunning] = useState(false);

  function goToStep(nextIdx: number) {
    setStepIdx(nextIdx);
    setSecondsLeft(steps[nextIdx].durationSec);
    setIsRunning(false);
  }

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const ticker = setInterval(() => {
      setSecondsLeft((seconds) => {
        if (seconds <= 1) {
          setIsRunning(false);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => clearInterval(ticker);
  }, [isRunning, secondsLeft]);

  const toggleTimer = () => {
    if (secondsLeft === 0) setSecondsLeft(step.durationSec);
    setIsRunning((wasRunning) => !wasRunning);
  };

  return { stepIdx, step, secondsLeft, isRunning, goToStep, toggleTimer };
}

/** Pause while running, repeat once it has run out, otherwise start. */
const timerLabelOf = (isRunning: boolean, secondsLeft: number) =>
  match({ isRunning, secondsLeft })
    .with({ isRunning: true }, () => `${ui.timerPausePrefix}${secondsLeft}${ui.timerUnit})`)
    .with({ secondsLeft: 0 }, () => ui.timerRepeatLabel)
    .with({ secondsLeft: P.number }, () => `${ui.timerStartPrefix}${secondsLeft}${ui.timerUnit}`)
    .exhaustive();

export function GuidedImageryFormat({ topic }: { readonly topic: TopicContent }) {
  const { slug, guidedImagery } = topic;
  const { title, intro, steps } = guidedImagery;
  const { stepIdx, step, secondsLeft, isRunning, goToStep, toggleTimer } = useImageryTimer(steps);
  const lastStepIdx = steps.length - 1;

  const fallbackImg = steps.find(({ image }) => image)?.image || `/images/${slug}/guided-1.webp`;
  const goBack = () => goToStep(Math.max(0, stepIdx - 1));
  const goForward = () => goToStep(Math.min(lastStepIdx, stepIdx + 1));
  const timerLabel = timerLabelOf(isRunning, secondsLeft);

  return (
    <article className={container({ width: "4xl", pad: "top" })}>
      <header className="mx-auto mb-8 max-w-2xl text-center">
        <span className={eyebrow({ tone: "secondary" })}>
          <GiThirdEye className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className={heading({ level: "format", spacing: "normal" })}>{title}</h1>
        <p className={text({ leading: "none", className: "mt-2" })}>
          <RichMathText text={intro} />
        </p>
      </header>

      <div className={surface({ radius: "hero", clip: true })}>
        <div className={s.media()}>
          <img src={step.image || fallbackImg} alt={step.title} className={coverImage()} />
          <div className={s.overlay()}>
            <div className="text-white">
              <span className={s.stage()}>
                {ui.stagePrefix} {step.stepNumber} {ui.stageMiddle} {steps.length}
              </span>
              <h2 className={heading({ level: "title", spacing: "tight" })}>{step.title}</h2>
            </div>
            <button type="button" onClick={toggleTimer} className={s.timer()}>
              <PiTimerDuotone className="h-4 w-4 text-amber-300" />
              {timerLabel}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step.stepNumber} initial={STEP_ENTER} animate={STEP_SHOWN} exit={STEP_LEAVING} className="space-y-6 p-6 sm:p-10">
            <p className={s.prompt()}>
              <RichMathText text={step.prompt} />
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className={CUE_CLASS_NAME}>
                <strong className={s.cueLabel({ tone: "gold" })}>{ui.sensoryHeading}</strong>
                <RichMathText text={step.sensoryCue} />
              </div>
              <div className={CUE_CLASS_NAME}>
                <strong className={s.cueLabel({ tone: "primary" })}>{ui.anchorHeading}</strong>
                <RichMathText text={step.conceptAnchor} />
              </div>
            </div>
            <div className={s.nav()}>
              <button type="button" disabled={stepIdx === 0} onClick={goBack} className={s.navButton()}>
                {ui.prevLabel}
              </button>
              <span className="font-mono-code text-xs text-ink-muted">
                {stepIdx + 1} / {steps.length}
              </span>
              <button type="button" disabled={stepIdx === lastStepIdx} onClick={goForward} className={s.navButton({ variant: "primary" })}>
                {ui.nextLabel}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </article>
  );
}
