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
  config: ReflMembershipConfig;
  step: number;
  onAdvance: () => void;
}

/** "Without a fence": collecting every ⟨x, y⟩ with x ∈ y forces the collection to hold pairs about itself. */
export function ReflWildChain({ config, step, onAdvance }: ReflWildChainProps) {
  const total = size(config.wildSteps);
  const done = step >= total;
  const shown = take(config.wildSteps, step);

  return (
    <div className="space-y-3">
      <div className={lab.headerRow()}>
        <div className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.wildTitle} /></div>
        {done && <span className={lab.badge({ tone: "solid" })}><RichMathText text={config.wildBadge} /></span>}
      </div>
      <p className={s.hint()}><RichMathText text={config.wildIntro} /></p>
      <div className={s.formula()}><MathTex tex={config.wildFormulaTex} /></div>

      <div className={s.ledger()}>
        <AnimatePresence initial={false}>
          {shown.map((w, idx) => (
            <motion.span
              key={w.tex}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className={s.ledgerChip({ final: done && idx === total - 1 })}
            >
              <MathTex tex={w.tex} />
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <ol className={s.chain()}>
        {shown.map((w, idx) => (
          <motion.li key={w.text} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={s.chainStep({ final: idx === total - 1 })}>
            <span className={s.chainIndex()}>{idx + 1}</span>
            <span><RichMathText text={w.text} /></span>
          </motion.li>
        ))}
      </ol>

      <button type="button" onClick={onAdvance} disabled={done} className={lab.toggle({ active: !done, shape: "pill" })}>
        <RichMathText text={step === 0 ? config.wildStartLabel : config.wildNextLabel} />
      </button>

      {done && (
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={s.verdict()}>
          <RichMathText text={config.wildVerdict} />
        </motion.p>
      )}
    </div>
  );
}
