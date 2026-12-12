"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GiThirdEye } from "react-icons/gi";
import { PiTimerDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { RichMathText } from "@/components/RichMathText";

export function GuidedImageryFormat({ topic }: { topic: TopicContent }) {
  const { guidedImagery } = topic;
  const ui = formatsUi.guidedImagery;
  const [stepIdx, setStepIdx] = useState(0);
  const step = guidedImagery.steps[stepIdx];
  const [secondsLeft, setSecondsLeft] = useState(step.durationSec);
  const [running, setRunning] = useState(false);

  const fallbackImg =
    guidedImagery.steps.find((s) => s.image)?.image || `/images/${topic.slug}/guided-1.webp`;

  function goToStep(nextIdx: number) {
    setStepIdx(nextIdx);
    setSecondsLeft(guidedImagery.steps[nextIdx].durationSec);
    setRunning(false);
  }

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, secondsLeft]);

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
      <header className="text-center max-w-2xl mx-auto mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-secondary)" }}>
          <GiThirdEye className="h-4 w-4" /> {ui.eyebrow}
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">{guidedImagery.title}</h1>
        <p className="text-sm mt-2" style={{ color: "var(--ink-secondary)" }}><RichMathText text={guidedImagery.intro} /></p>
      </header>

      <div className="paper-card rounded-[2rem] overflow-hidden">
        <div className="relative h-60 sm:h-72 w-full overflow-hidden">
          <img src={step.image || fallbackImg} alt={step.title} className="h-full w-full object-cover art-adaptive" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end justify-between gap-4 p-6">
            <div className="text-white">
              <span className="text-xs uppercase tracking-widest text-amber-300">
                {ui.stagePrefix} {step.stepNumber} {ui.stageMiddle} {guidedImagery.steps.length}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">{step.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(step.durationSec);
                setRunning((r) => !r);
              }}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-white/25"
            >
              <PiTimerDuotone className="h-4 w-4 text-amber-300" />
              {running ? `${ui.timerPausePrefix}${secondsLeft}${ui.timerUnit})` : secondsLeft === 0 ? ui.timerRepeatLabel : `${ui.timerStartPrefix}${secondsLeft}${ui.timerUnit}`}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step.stepNumber} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="p-6 sm:p-10 space-y-6">
            <p className="font-literary text-xl sm:text-2xl leading-[1.9]"><RichMathText text={step.prompt} /></p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="paper-inset rounded-2xl p-4 text-xs leading-relaxed">
                <strong className="block uppercase tracking-wider mb-1" style={{ color: "var(--accent-gold)" }}>{ui.sensoryHeading}</strong>
                <RichMathText text={step.sensoryCue} />
              </div>
              <div className="paper-inset rounded-2xl p-4 text-xs leading-relaxed">
                <strong className="block uppercase tracking-wider mb-1" style={{ color: "var(--accent-primary)" }}>{ui.anchorHeading}</strong>
                <RichMathText text={step.conceptAnchor} />
              </div>
            </div>
            <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: "var(--border-hairline)" }}>
              <button type="button" disabled={stepIdx === 0} onClick={() => goToStep(Math.max(0, stepIdx - 1))} className="rounded-full border px-5 py-2 text-sm font-semibold disabled:opacity-35 cursor-pointer" style={{ borderColor: "var(--border-strong)" }}>
                {ui.prevLabel}
              </button>
              <span className="text-xs font-mono-code" style={{ color: "var(--ink-muted)" }}>{stepIdx + 1} / {guidedImagery.steps.length}</span>
              <button type="button" disabled={stepIdx === guidedImagery.steps.length - 1} onClick={() => goToStep(Math.min(guidedImagery.steps.length - 1, stepIdx + 1))} className="rounded-full px-5 py-2 text-sm font-semibold text-white disabled:opacity-35 cursor-pointer" style={{ backgroundColor: "var(--accent-primary)" }}>
                {ui.nextLabel}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </article>
  );
}
