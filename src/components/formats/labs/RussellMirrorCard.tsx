"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { constant, includes, size, take, union } from "lodash-es";
import { match } from "ts-pattern";
import type { RussellMirrorConfiguration } from "@/data/schema/russell-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabTitle } from "./LabTitle";
import { AssumeButtons } from "./RussellAssumeButtons";
import { RichLine } from "./RichLine";
import { RussellMirrorVortex3D } from "./RussellMirrorVortex3D";
import type { VortexMode } from "./russell-vortex-scene";
import { LAB_BADGES, LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { russell as russellStyles } from "./RussellLabs.styles";
import { type Assumption, MirrorButtons, ChainLine } from "./RussellMirrorCard-parts";
import {
  RUSSELL_MIRROR_CARD_CHAIN_MOTION,
  VERDICT_FROM,
  VERDICT_TO,
  whenAssumedInside,
  whenAssumptionOut,
  whenNothingAssumed,
  whenReachedEnd,
  whenWithoutAssumption,
} from "./russell-mirror-card-helpers";

interface RussellMirrorCardProps {
  readonly configuration: RussellMirrorConfiguration;
}

export function RussellMirrorCard({ configuration }: RussellMirrorCardProps) {
  const [assumption, setAssumption] = useState<Assumption | null>(null);
  const [step, setStep] = useState(0);
  const [explored, setExplored] = useState<Assumption[]>([]);

  const chain = match(assumption)
    .with("in", constant(configuration.chainIn))
    .with("out", constant(configuration.chainOut))
    .with(null, whenNothingAssumed)
    .exhaustive();
  const hasReachedEnd = assumption !== null && step >= size(chain) - 1;
  const mode: VortexMode = match({ assumption, hasReachedEnd })
    .with({ assumption: null }, whenWithoutAssumption)
    .with({ hasReachedEnd: true }, whenReachedEnd)
    .with({ assumption: "in" }, whenAssumedInside)
    .with({ assumption: "out" }, whenAssumptionOut)
    .exhaustive();
  const tag = match(mode)
    .with("idle", constant(configuration.idleTag))
    .with("in", constant(configuration.insideTag))
    .with("out", constant(configuration.outsideTag))
    .with("flip", constant(configuration.flipTag))
    .exhaustive();
  const isSolved = includes(explored, "in") && includes(explored, "out");

  function assume(next: Assumption) {
    setAssumption(next);
    setStep(0);
  }

  function advance() {
    if (assumption === null || hasReachedEnd) return;
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep >= size(chain) - 1) {
      const updateExplored = (previous: Assumption[]) => union(previous, [assumption]);
      setExplored(updateExplored);
    }
  }

  function reset() {
    setAssumption(null);
    setStep(0);
    setExplored([]);
  }

  const contradictionBadge = hasReachedEnd ? (
    <span className={LAB_BADGES.solid}>{configuration.contradictionBadge}</span>
  ) : null;
  const renderChainLine = (line: string, index: number) => {
    const chainLineKey = `${assumption}-${index}`;
    return <ChainLine key={chainLineKey} hasReachedEnd={hasReachedEnd} index={index} chain={chain} line={line} />;
  };
  const chainLines = take(chain, step + 1).map(renderChainLine);
  const reasoningChain =
    assumption === null ? (
      <RichLine className={russellStyles.note()} text={configuration.idleNote} />
    ) : (
      <ol className={russellStyles.chain()}>
        <AnimatePresence {...RUSSELL_MIRROR_CARD_CHAIN_MOTION}>{chainLines}</AnimatePresence>
      </ol>
    );

  const verdictPanel = isSolved ? (
    <motion.p initial={VERDICT_FROM} animate={VERDICT_TO} className={russellStyles.verdict()}>
      <RichMathText text={configuration.verdict} />
    </motion.p>
  ) : null;

  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={configuration.eyebrow} title={configuration.title} look={LAB_EYEBROWS.secondary} />
        {contradictionBadge}
      </div>
      <RichLine className={LAB_LOOKS.intro} text={configuration.intro} />

      <RussellMirrorVortex3D mode={mode} hint={configuration.stageHint} tag={tag} />

      <div className={russellStyles.choiceRow()}>
        <AssumeButtons assumption={assumption} assume={assume} configuration={configuration} />
      </div>

      {reasoningChain}

      <MirrorButtons
        assumption={assumption}
        hasReachedEnd={hasReachedEnd}
        advance={advance}
        configuration={configuration}
        reset={reset}
        explored={explored}
      />

      {verdictPanel}
    </section>
  );
}
