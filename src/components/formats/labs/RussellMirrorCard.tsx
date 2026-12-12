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

export function RussellMirrorCard({ config }: { config: RussellMirrorConfig }) {
  const [assumption, setAssumption] = useState<Assumption | null>(null);
  const [step, setStep] = useState(0);
  const [explored, setExplored] = useState<Assumption[]>([]);

  const chain = match(assumption)
    .with("in", () => config.chainIn)
    .with("out", () => config.chainOut)
    .with(null, () => [])
    .exhaustive();
  const reachedEnd = assumption !== null && step >= size(chain) - 1;
  const mode: VortexMode = match({ assumption, reachedEnd })
    .with({ assumption: null }, () => "idle" as const)
    .with({ reachedEnd: true }, () => "flip" as const)
    .with({ assumption: "in" }, () => "in" as const)
    .with({ assumption: "out" }, () => "out" as const)
    .exhaustive();
  const tag = match(mode)
    .with("idle", () => config.idleTag)
    .with("in", () => config.insideTag)
    .with("out", () => config.outsideTag)
    .with("flip", () => config.flipTag)
    .exhaustive();
  const solved = includes(explored, "in") && includes(explored, "out");

  function assume(next: Assumption) {
    setAssumption(next);
    setStep(0);
  }

  function advance() {
    if (assumption === null || reachedEnd) return;
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep >= size(chain) - 1) setExplored((prev) => union(prev, [assumption]));
  }

  function reset() {
    setAssumption(null);
    setStep(0);
    setExplored([]);
  }

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        {reachedEnd && <span className={lab.badge({ tone: "solid" })}>{config.contradictionBadge}</span>}
      </div>
      <p className={text({ size: "md" })}><RichMathText text={config.intro} /></p>

      <RussellMirrorVortex3D mode={mode} hint={config.stageHint} tag={tag} />

      <div className={s.choiceRow()}>
        {(["in", "out"] as const).map((a) => (
          <motion.button
            key={a}
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => assume(a)}
            className={lab.toggle({ active: assumption === a, shape: "block", outlined: true })}
          >
            <RichMathText text={a === "in" ? config.assumeInLabel : config.assumeOutLabel} />
          </motion.button>
        ))}
      </div>

      {assumption === null ? (
        <p className={s.note()}><RichMathText text={config.idleNote} /></p>
      ) : (
        <ol className={s.chain()}>
          <AnimatePresence initial={false}>
            {take(chain, step + 1).map((line, idx) => (
              <motion.li
                key={`${assumption}-${idx}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={s.chainStep({ final: reachedEnd && idx === size(chain) - 1 })}
              >
                <span className={s.chainIndex()}>{idx + 1}</span>
                <span><RichMathText text={line} /></span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}

      <div className={s.choiceRow()}>
        <button type="button" onClick={advance} disabled={assumption === null || reachedEnd} className={lab.toggle({ active: !reachedEnd && assumption !== null, shape: "pill" })}>
          {config.nextLabel}
        </button>
        <button type="button" onClick={reset} className={lab.toggle({ shape: "pill" })}>
          {config.resetLabel}
        </button>
        <span className={lab.badge({ tone: "selection" })}>
          {config.exploredPrefix} {size(explored)}/2
        </span>
      </div>

      {solved && (
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={s.verdict()}>
          <RichMathText text={config.verdict} />
        </motion.p>
      )}
    </section>
  );
}
