"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { includes, size, take, union } from "lodash-es";
import { match } from "ts-pattern";
import type { RussellMirrorConfig } from "@/data/schema/russell-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { RichLine } from "./RichLine";
import { RussellMirrorVortex3D } from "./RussellMirrorVortex3D";
import type { VortexMode } from "./russell-vortex-scene";
import { LAB_BADGES, LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { russell as s } from "./RussellLabs.styles";
import { type Assumption, MirrorButtons, ChainLine } from "./RussellMirrorCard-parts";

const TAP_SHRINK = { scale: 0.95 };

const VERDICT_FROM = { opacity: 0, y: 10 };

const VERDICT_TO = { opacity: 1, y: 0 };

const RUSSELL_MIRROR_CARD_CHAIN_MOTION = { initial: false } as const;

export function RussellMirrorCard({ config }: { readonly config: RussellMirrorConfig }) {
  const [assumption, setAssumption] = useState<Assumption | null>(null);
  const [step, setStep] = useState(0);
  const [explored, setExplored] = useState<Assumption[]>([]);

  const chain = match(assumption)
    .with("in", () => config.chainIn)
    .with("out", () => config.chainOut)
    .with(null, () => [])
    .exhaustive();
  const hasReachedEnd = assumption !== null && step >= size(chain) - 1;
  const mode: VortexMode = match({ assumption, hasReachedEnd })
    .with({ assumption: null }, () => "idle" as const)
    .with({ hasReachedEnd: true }, () => "flip" as const)
    .with({ assumption: "in" }, () => "in" as const)
    .with({ assumption: "out" }, () => "out" as const)
    .exhaustive();
  const tag = match(mode)
    .with("idle", () => config.idleTag)
    .with("in", () => config.insideTag)
    .with("out", () => config.outsideTag)
    .with("flip", () => config.flipTag)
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
    if (nextStep >= size(chain) - 1) setExplored((prev) => union(prev, [assumption]));
  }

  function reset() {
    setAssumption(null);
    setStep(0);
    setExplored([]);
  }

  const contradictionBadge = hasReachedEnd ? <span className={LAB_BADGES.solid}>{config.contradictionBadge}</span> : null;
  const assumeButtons = (["in", "out"] as const).map((a) => {
    const pickAssumption = () => assume(a);
    const assumeLabel = a === "in" ? config.assumeInLabel : config.assumeOutLabel;
    const assumptionButtonClassName = lab.toggle({ active: assumption === a, shape: "block", outlined: true });
    return (
      <motion.button key={a} type={BUTTON_TYPE} whileTap={TAP_SHRINK} onClick={pickAssumption} className={assumptionButtonClassName}>
        <RichMathText text={assumeLabel} />
      </motion.button>
    );
  });
  const chainLines = take(chain, step + 1).map((line, idx) => {
    const chainLineKey = `${assumption}-${idx}`;
    return <ChainLine key={chainLineKey} hasReachedEnd={hasReachedEnd} idx={idx} chain={chain} line={line} />;
  });
  const reasoningChain =
    assumption === null ? (
      <RichLine className={s.note()} text={config.idleNote} />
    ) : (
      <ol className={s.chain()}>
        <AnimatePresence {...RUSSELL_MIRROR_CARD_CHAIN_MOTION}>{chainLines}</AnimatePresence>
      </ol>
    );

  const verdictPanel = isSolved ? (
    <motion.p initial={VERDICT_FROM} animate={VERDICT_TO} className={s.verdict()}>
      <RichMathText text={config.verdict} />
    </motion.p>
  ) : null;

  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={config.eyebrow} title={config.title} look={LAB_EYEBROWS.secondary} />
        {contradictionBadge}
      </div>
      <RichLine className={LAB_LOOKS.intro} text={config.intro} />

      <RussellMirrorVortex3D mode={mode} hint={config.stageHint} tag={tag} />

      <div className={s.choiceRow()}>{assumeButtons}</div>

      {reasoningChain}

      <MirrorButtons
        assumption={assumption}
        hasReachedEnd={hasReachedEnd}
        advance={advance}
        config={config}
        reset={reset}
        explored={explored}
      />

      {verdictPanel}
    </section>
  );
}
