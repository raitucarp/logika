"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { includes, size, take, union } from "lodash-es";
import { match } from "ts-pattern";
import type { RussellMirrorConfig } from "@/data/schema/russell-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RussellMirrorVortex3D } from "./RussellMirrorVortex3D";
import type { VortexMode } from "./russell-vortex-scene";
import { lab } from "./lab.styles";
import { russell as s } from "./RussellLabs.styles";

type Assumption = "in" | "out";

const TAP_SHRINK = { scale: 0.95 };
const ENTRY_FROM = { opacity: 0, x: -10 };
const ENTRY_TO = { opacity: 1, x: 0 };
const VERDICT_FROM = { opacity: 0, y: 10 };
const VERDICT_TO = { opacity: 1, y: 0 };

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

  const contradictionBadge = hasReachedEnd ? <span className={lab.badge({ tone: "solid" })}>{config.contradictionBadge}</span> : null;
  const assumeButtons = (["in", "out"] as const).map((a) => {
    const pickAssumption = () => assume(a);
    const assumeLabel = a === "in" ? config.assumeInLabel : config.assumeOutLabel;
    return (
      <motion.button
        key={a}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={pickAssumption}
        className={lab.toggle({ active: assumption === a, shape: "block", outlined: true })}
      >
        <RichMathText text={assumeLabel} />
      </motion.button>
    );
  });
  const chainLines = take(chain, step + 1).map((line, idx) => (
    <motion.li
      key={`${assumption}-${idx}`}
      initial={ENTRY_FROM}
      animate={ENTRY_TO}
      className={s.chainStep({ final: hasReachedEnd && idx === size(chain) - 1 })}
    >
      <span className={s.chainIndex()}>{idx + 1}</span>
      <span><RichMathText text={line} /></span>
    </motion.li>
  ));
  const reasoningChain = assumption === null ? (
    <p className={s.note()}><RichMathText text={config.idleNote} /></p>
  ) : (
    <ol className={s.chain()}>
      <AnimatePresence initial={false}>
        {chainLines}
      </AnimatePresence>
    </ol>
  );
  const isNextDisabled = assumption === null || hasReachedEnd;
  const verdictPanel = isSolved ? (
    <motion.p initial={VERDICT_FROM} animate={VERDICT_TO} className={s.verdict()}>
      <RichMathText text={config.verdict} />
    </motion.p>
  ) : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        {contradictionBadge}
      </div>
      <p className={text({ size: "md" })}><RichMathText text={config.intro} /></p>

      <RussellMirrorVortex3D mode={mode} hint={config.stageHint} tag={tag} />

      <div className={s.choiceRow()}>
        {assumeButtons}
      </div>

      {reasoningChain}

      <div className={s.choiceRow()}>
        <button type="button" onClick={advance} disabled={isNextDisabled} className={lab.toggle({ active: !hasReachedEnd && assumption !== null, shape: "pill" })}>
          {config.nextLabel}
        </button>
        <button type="button" onClick={reset} className={lab.toggle({ shape: "pill" })}>
          {config.resetLabel}
        </button>
        <span className={lab.badge({ tone: "selection" })}>
          {config.exploredPrefix} {size(explored)}/2
        </span>
      </div>

      {verdictPanel}
    </section>
  );
}
