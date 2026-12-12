"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GiThirdEye } from "react-icons/gi";
import { PiTimerDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";
import { container, coverImage, eyebrow, heading, surface, text } from "@/components/ui/recipes";
import { guidedImagery as s } from "./GuidedImageryFormat.styles";

export function GuidedImageryFormat({ topic }: { topic: TopicContent }) {
  const { guidedImagery } = topic;
  const ui = formatsUi.guidedImagery;
  const [stepIdx, setStepIdx] = useState(0);
  const step = guidedImagery.steps[stepIdx];
  const [secondsLeft, setSecondsLeft] = useState(step.durationSec);
  const [running, setRunning] = useState(false);

  const fallbackImg =
    guidedImagery.steps.find((st) => st.image)?.image || `/images/${topic.slug}/guided-1.webp`;

  function goToStep(nextIdx: number) {
    setStepIdx(nextIdx);
    setSecondsLeft(guidedImagery.steps[nextIdx].durationSec);
    setRunning(false);
  }

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((sec) => {
        if (sec <= 1) {
          setRunning(false);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, secondsLeft]);

  const cue = surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-xs leading-relaxed" });

  return (
    <article className={container({ width: "4xl", pad: "top" })}>
      <header className="mx-auto mb-8 max-w-2xl text-center">
        <span className={eyebrow({ tone: "secondary" })}>
          <GiThirdEye className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className={heading({ level: "format", spacing: "normal" })}>{guidedImagery.title}</h1>
        <p className={text({ leading: "none", className: "mt-2" })}><RichMathText text={guidedImagery.intro} /></p>
      </header>

      <div className={surface({ radius: "hero", clip: true })}>
        <div className={s.media()}>
          <img src={step.image || fallbackImg} alt={step.title} className={coverImage()} />
          <div className={s.overlay()}>
            <div className="text-white">
              <span className={s.stage()}>
                {ui.stagePrefix} {step.stepNumber} {ui.stageMiddle} {guidedImagery.steps.length}
              </span>
              <h2 className={heading({ level: "title", spacing: "tight" })}>{step.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(step.durationSec);
                setRunning((r) => !r);
              }}
              className={s.timer()}
            >
              <PiTimerDuotone className="h-4 w-4 text-amber-300" />
              {running ? `${ui.timerPausePrefix}${secondsLeft}${ui.timerUnit})` : secondsLeft === 0 ? ui.timerRepeatLabel : `${ui.timerStartPrefix}${secondsLeft}${ui.timerUnit}`}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step.stepNumber} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6 p-6 sm:p-10">
            <p className={s.prompt()}><RichMathText text={step.prompt} /></p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className={cue}>
                <strong className={s.cueLabel({ tone: "gold" })}>{ui.sensoryHeading}</strong>
                <RichMathText text={step.sensoryCue} />
              </div>
              <div className={cue}>
                <strong className={s.cueLabel({ tone: "primary" })}>{ui.anchorHeading}</strong>
                <RichMathText text={step.conceptAnchor} />
              </div>
            </div>
            <div className={s.nav()}>
              <button type="button" disabled={stepIdx === 0} onClick={() => goToStep(Math.max(0, stepIdx - 1))} className={s.navButton()}>
                {ui.prevLabel}
              </button>
              <span className="font-mono-code text-xs text-ink-muted">{stepIdx + 1} / {guidedImagery.steps.length}</span>
              <button type="button" disabled={stepIdx === guidedImagery.steps.length - 1} onClick={() => goToStep(Math.min(guidedImagery.steps.length - 1, stepIdx + 1))} className={s.navButton({ variant: "primary" })}>
                {ui.nextLabel}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </article>
  );
}
