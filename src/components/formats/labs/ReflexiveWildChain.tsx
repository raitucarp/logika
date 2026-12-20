"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { size, take } from "lodash-es";
import type { ReflexiveMembershipConfiguration, ReflexiveWildStep } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { LAB_BADGES, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";

interface ReflexiveWildChainProps {
  readonly configuration: ReflexiveMembershipConfiguration;
  readonly step: number;
  readonly onAdvance: () => void;
}

const CHIP_FROM = { opacity: 0, scale: 0.85 };
const CHIP_TO = { opacity: 1, scale: 1 };
const STEP_FROM = { opacity: 0, x: -10 };
const STEP_TO = { opacity: 1, x: 0 };
const VERDICT_FROM = { opacity: 0, y: 10 };
const VERDICT_TO = { opacity: 1, y: 0 };

const REFLEXIVE_WILD_CHAIN_CHIP_MOTION = { initial: false } as const;

interface ChainStepProps {
  readonly index: number;
  readonly total: number;
  readonly text: string;
}

/** One step of the argument, shown once it is reached. */
function ChainStep({ index, total, text }: ChainStepProps) {
  const stepClassName = otherReflexive.chainStep({ final: index === total - 1 });
  return (
    <motion.li initial={STEP_FROM} animate={STEP_TO} className={stepClassName}>
      <span className={otherReflexive.chainIndex()}>{index + 1}</span>
      <span>
        <RichMathText text={text} />
      </span>
    </motion.li>
  );
}

/** "Without a fence": collecting every ⟨x, y⟩ with x ∈ y forces the collection to hold pairs about itself. */
export function ReflexiveWildChain({ configuration, step, onAdvance }: ReflexiveWildChainProps) {
  const total = size(configuration.wildSteps);
  const isDone = step >= total;
  const shown = take(configuration.wildSteps, step);

  const doneBadge = isDone ? (
    <span className={LAB_BADGES.solid}>
      <RichMathText text={configuration.wildBadge} />
    </span>
  ) : null;
  const renderLedgerChip = ({ tex }: ReflexiveWildStep, index: number) => {
    const chipClassName = otherReflexive.ledgerChip({ final: isDone && index === total - 1 });
    return (
      <motion.span key={tex} initial={CHIP_FROM} animate={CHIP_TO} className={chipClassName}>
        <MathTex tex={tex} />
      </motion.span>
    );
  };
  const ledgerChips = shown.map(renderLedgerChip);
  const renderChainStep = ({ text }: ReflexiveWildStep, index: number) => (
    <ChainStep key={text} index={index} total={total} text={text} />
  );
  const chainSteps = shown.map(renderChainStep);
  const advanceLabel = step === 0 ? configuration.wildStartLabel : configuration.wildNextLabel;
  const verdictLine = isDone ? (
    <motion.p initial={VERDICT_FROM} animate={VERDICT_TO} className={otherReflexive.verdict()}>
      <RichMathText text={configuration.wildVerdict} />
    </motion.p>
  ) : null;
  const advanceButtonClassName = lab.toggle({ active: !isDone, shape: "pill" });
  return (
    <div className={LAB_STACKS.wide}>
      <div className={lab.headerRow()}>
        <div className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={configuration.wildTitle} />
        </div>
        {doneBadge}
      </div>
      <RichLine className={otherReflexive.hint()} text={configuration.wildIntro} />
      <FormulaBox className={otherReflexive.formula()} tex={configuration.wildFormulaTex} />

      <div className={otherReflexive.ledger()}>
        <AnimatePresence {...REFLEXIVE_WILD_CHAIN_CHIP_MOTION}>{ledgerChips}</AnimatePresence>
      </div>

      <ol className={otherReflexive.chain()}>{chainSteps}</ol>

      <button type={BUTTON_TYPE} onClick={onAdvance} disabled={isDone} className={advanceButtonClassName}>
        <RichMathText text={advanceLabel} />
      </button>

      {verdictLine}
    </div>
  );
}
