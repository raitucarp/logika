"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { size, take } from "lodash-es";
import type { ReflMembershipConfig } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { LAB_BADGES, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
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

const REFL_WILD_CHAIN_CHIP_MOTION = { initial: false } as const;

interface ChainStepProps {
  readonly idx: number;
  readonly total: number;
  readonly text: string;
}

/** One step of the argument, shown once it is reached. */
function ChainStep({ idx, total, text }: ChainStepProps) {
  const stepClassName = s.chainStep({ final: idx === total - 1 });
  return (
    <motion.li initial={STEP_FROM} animate={STEP_TO} className={stepClassName}>
      <span className={s.chainIndex()}>{idx + 1}</span>
      <span>
        <RichMathText text={text} />
      </span>
    </motion.li>
  );
}

/** "Without a fence": collecting every ⟨x, y⟩ with x ∈ y forces the collection to hold pairs about itself. */
export function ReflWildChain({ config, step, onAdvance }: ReflWildChainProps) {
  const total = size(config.wildSteps);
  const isDone = step >= total;
  const shown = take(config.wildSteps, step);

  const doneBadge = isDone ? (
    <span className={LAB_BADGES.solid}>
      <RichMathText text={config.wildBadge} />
    </span>
  ) : null;
  const ledgerChips = shown.map(({ tex }, idx) => {
    const chipClassName = s.ledgerChip({ final: isDone && idx === total - 1 });
    return (
      <motion.span key={tex} initial={CHIP_FROM} animate={CHIP_TO} className={chipClassName}>
        <MathTex tex={tex} />
      </motion.span>
    );
  });
  const chainSteps = shown.map(({ text }, idx) => <ChainStep key={text} idx={idx} total={total} text={text} />);
  const advanceLabel = step === 0 ? config.wildStartLabel : config.wildNextLabel;
  const verdictLine = isDone ? (
    <motion.p initial={VERDICT_FROM} animate={VERDICT_TO} className={s.verdict()}>
      <RichMathText text={config.wildVerdict} />
    </motion.p>
  ) : null;
  const advanceButtonClassName = lab.toggle({ active: !isDone, shape: "pill" });
  return (
    <div className={LAB_STACKS.wide}>
      <div className={lab.headerRow()}>
        <div className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={config.wildTitle} />
        </div>
        {doneBadge}
      </div>
      <RichLine className={s.hint()} text={config.wildIntro} />
      <FormulaBox className={s.formula()} tex={config.wildFormulaTex} />

      <div className={s.ledger()}>
        <AnimatePresence {...REFL_WILD_CHAIN_CHIP_MOTION}>{ledgerChips}</AnimatePresence>
      </div>

      <ol className={s.chain()}>{chainSteps}</ol>

      <button type={BUTTON_TYPE} onClick={onAdvance} disabled={isDone} className={advanceButtonClassName}>
        <RichMathText text={advanceLabel} />
      </button>

      {verdictLine}
    </div>
  );
}
