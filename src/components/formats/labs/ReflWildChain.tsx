"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { size, take } from "lodash-es";
import type { ReflMembershipConfig } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { lab } from "./lab.styles";
import { refl as s } from "./ReflectionsLabs.styles";

interface ReflWildChainProps {
  readonly config: ReflMembershipConfig;
  readonly step: number;
  readonly onAdvance: () => void;
}

const CHIP_FROM = { opacity: 0, scale: 0.85 };
const CHIP_TO = { opacity: 1, scale: 1 };
const STEP_FROM = { opacity: 0, x: -10 };
const STEP_TO = { opacity: 1, x: 0 };
const VERDICT_FROM = { opacity: 0, y: 10 };
const VERDICT_TO = { opacity: 1, y: 0 };

/** "Without a fence": collecting every ⟨x, y⟩ with x ∈ y forces the collection to hold pairs about itself. */
export function ReflWildChain({ config, step, onAdvance }: ReflWildChainProps) {
  const total = size(config.wildSteps);
  const isDone = step >= total;
  const shown = take(config.wildSteps, step);

  const doneBadge = isDone ? <span className={lab.badge({ tone: "solid" })}><RichMathText text={config.wildBadge} /></span> : null;
  const ledgerChips = shown.map(({ tex }, idx) => (
    <motion.span
      key={tex}
      initial={CHIP_FROM}
      animate={CHIP_TO}
      className={s.ledgerChip({ final: isDone && idx === total - 1 })}
    >
      <MathTex tex={tex} />
    </motion.span>
  ));
  const chainSteps = shown.map(({ text }, idx) => (
    <motion.li key={text} initial={STEP_FROM} animate={STEP_TO} className={s.chainStep({ final: idx === total - 1 })}>
      <span className={s.chainIndex()}>{idx + 1}</span>
      <span><RichMathText text={text} /></span>
    </motion.li>
  ));
  const advanceLabel = step === 0 ? config.wildStartLabel : config.wildNextLabel;
  const verdictLine = isDone ? (
    <motion.p initial={VERDICT_FROM} animate={VERDICT_TO} className={s.verdict()}>
      <RichMathText text={config.wildVerdict} />
    </motion.p>
  ) : null;
  return (
    <div className="space-y-3">
      <div className={lab.headerRow()}>
        <div className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.wildTitle} /></div>
        {doneBadge}
      </div>
      <p className={s.hint()}><RichMathText text={config.wildIntro} /></p>
      <div className={s.formula()}><MathTex tex={config.wildFormulaTex} /></div>

      <div className={s.ledger()}>
        <AnimatePresence initial={false}>
          {ledgerChips}
        </AnimatePresence>
      </div>

      <ol className={s.chain()}>
        {chainSteps}
      </ol>

      <button type="button" onClick={onAdvance} disabled={isDone} className={lab.toggle({ active: !isDone, shape: "pill" })}>
        <RichMathText text={advanceLabel} />
      </button>

      {verdictLine}
    </div>
  );
}
