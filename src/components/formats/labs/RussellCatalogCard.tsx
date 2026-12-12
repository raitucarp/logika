"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { every, filter, has, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { RussellCatalogConfig, RussellCatalogSet } from "@/data/schema/russell-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { russell as s } from "./RussellLabs.styles";

type Verdicts = Record<string, boolean>;
type FinalPick = "self" | "notSelf" | null;

const cardState = (set: RussellCatalogSet, verdicts: Verdicts) =>
  match({ answered: has(verdicts, set.id), right: verdicts[set.id] === set.selfMember })
    .with({ answered: false }, () => "open" as const)
    .with({ right: true }, () => "right" as const)
    .otherwise(() => "wrong" as const);

export function RussellCatalogCard({ config }: { config: RussellCatalogConfig }) {
  const [verdicts, setVerdicts] = useState<Verdicts>({});
  const [finalPick, setFinalPick] = useState<FinalPick>(null);

  const mark = (id: string, saidSelf: boolean) => setVerdicts((prev) => ({ ...prev, [id]: saidSelf }));
  const answered = filter(config.sets, (set) => has(verdicts, set.id));
  const allRight = every(config.sets, (set) => cardState(set, verdicts) === "right");
  const collected = filter(config.sets, (set) => verdicts[set.id] === false);
  const collectionTex = `${config.collectionTexPrefix} \\{ ${map(collected, "tex").join(",\\; ")} \\}`;

  const finalNote = match(finalPick)
    .with("self", () => config.finalSelfNote)
    .with("notSelf", () => config.finalNotSelfNote)
    .with(null, () => null)
    .exhaustive();

  function reset() {
    setVerdicts({});
    setFinalPick(null);
  }

  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow()}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        <span className={lab.badge({ tone: "hint" })}>
          {config.progressLabel} {size(answered)}/{size(config.sets)}
        </span>
      </div>
      <p className={text({ size: "md" })}><RichMathText text={config.intro} /></p>

      <div className={s.catalogGrid()}>
        {config.sets.map((set) => {
          const state = cardState(set, verdicts);
          return (
            <div key={set.id} className={s.setCard({ state })}>
              <div className={s.setTex()}><MathTex tex={set.tex} /></div>
              <p className={text({ size: "sm" })}><RichMathText text={set.name} /></p>
              <div className={s.choiceRow()}>
                {([true, false] as const).map((saidSelf) => (
                  <motion.button
                    key={String(saidSelf)}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => mark(set.id, saidSelf)}
                    className={lab.toggle({ active: verdicts[set.id] === saidSelf, shape: "pill" })}
                  >
                    <RichMathText text={saidSelf ? config.selfLabel : config.notSelfLabel} />
                  </motion.button>
                ))}
              </div>
              {state !== "open" && (
                <p className={s.feedback({ ok: state === "right" })}>
                  <strong>{state === "right" ? config.rightPrefix : config.wrongPrefix}</strong>{" "}
                  <RichMathText text={set.why} />
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className={s.collection()}>
        <div className={lab.label({ size: "xs", caps: true })}>{config.collectionTitle}</div>
        <div className="overflow-x-auto text-sm"><MathTex tex={collectionTex} /></div>
      </div>

      {allRight && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={s.finalCard()}>
          <p className={text({ size: "md", tone: "ink", weight: "semibold" })}>
            <RichMathText text={config.finalPrompt} />
          </p>
          <div className={s.setTex()}><MathTex tex={config.finalCardTex} /></div>
          <div className={s.choiceRow()}>
            {(["self", "notSelf"] as const).map((pick) => (
              <button
                key={pick}
                type="button"
                onClick={() => setFinalPick(pick)}
                className={lab.toggle({ active: finalPick === pick, shape: "pill" })}
              >
                <RichMathText text={pick === "self" ? config.selfLabel : config.notSelfLabel} />
              </button>
            ))}
          </div>
          {finalNote && <p className={s.note()}><RichMathText text={finalNote} /></p>}
        </motion.div>
      )}

      <button type="button" onClick={reset} className={lab.toggle({ shape: "pill" })}>
        {config.resetLabel}
      </button>
    </section>
  );
}
