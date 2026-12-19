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

const cardState = ({ id, selfMember }: RussellCatalogSet, verdicts: Verdicts) =>
  match({ answered: has(verdicts, id), right: verdicts[id] === selfMember })
    .with({ answered: false }, () => "open" as const)
    .with({ right: true }, () => "right" as const)
    .otherwise(() => "wrong" as const);

const TAP_SHRINK = { scale: 0.95 };
const ENTRY_FROM = { opacity: 0, y: 12 };
const ENTRY_TO = { opacity: 1, y: 0 };

export function RussellCatalogCard({ config }: { readonly config: RussellCatalogConfig }) {
  const [verdicts, setVerdicts] = useState<Verdicts>({});
  const [finalPick, setFinalPick] = useState<FinalPick>(null);

  const mark = (id: string, hasSaidSelf: boolean) => setVerdicts((prev) => ({ ...prev, [id]: hasSaidSelf }));
  const answered = filter(config.sets, ({ id }) => has(verdicts, id));
  const isAllRight = every(config.sets, (set) => cardState(set, verdicts) === "right");
  const collected = filter(config.sets, ({ id }) => verdicts[id] === false);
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

  const catalogCards = config.sets.map((set) => {
    const state = cardState(set, verdicts);
    const answerButtons = ([true, false] as const).map((hasSaidSelf) => {
      const markAnswer = () => mark(set.id, hasSaidSelf);
      const answerLabel = hasSaidSelf ? config.selfLabel : config.notSelfLabel;
      return (
        <motion.button
          key={String(hasSaidSelf)}
          type="button"
          whileTap={TAP_SHRINK}
          onClick={markAnswer}
          className={lab.toggle({ active: verdicts[set.id] === hasSaidSelf, shape: "pill" })}
        >
          <RichMathText text={answerLabel} />
        </motion.button>
      );
    });
    const feedbackPrefix = state === "right" ? config.rightPrefix : config.wrongPrefix;
    const feedbackNote = state !== "open" ? (
      <p className={s.feedback({ ok: state === "right" })}>
        <strong>{feedbackPrefix}</strong>{" "}
        <RichMathText text={set.why} />
      </p>
    ) : null;
    return (
      <div key={set.id} className={s.setCard({ state })}>
        <div className={s.setTex()}><MathTex tex={set.tex} /></div>
        <p className={text({ size: "sm" })}><RichMathText text={set.name} /></p>
        <div className={s.choiceRow()}>
          {answerButtons}
        </div>
        {feedbackNote}
      </div>
    );
  });
  const finalButtons = (["self", "notSelf"] as const).map((pick) => {
    const pickFinal = () => setFinalPick(pick);
    const finalLabel = pick === "self" ? config.selfLabel : config.notSelfLabel;
    return (
      <button
        key={pick}
        type="button"
        onClick={pickFinal}
        className={lab.toggle({ active: finalPick === pick, shape: "pill" })}
      >
        <RichMathText text={finalLabel} />
      </button>
    );
  });
  const finalNoteText = finalNote ? <p className={s.note()}><RichMathText text={finalNote} /></p> : null;
  const finalCard = isAllRight ? (
    <motion.div initial={ENTRY_FROM} animate={ENTRY_TO} className={s.finalCard()}>
      <p className={text({ size: "md", tone: "ink", weight: "semibold" })}>
        <RichMathText text={config.finalPrompt} />
      </p>
      <div className={s.setTex()}><MathTex tex={config.finalCardTex} /></div>
      <div className={s.choiceRow()}>
        {finalButtons}
      </div>
      {finalNoteText}
    </motion.div>
  ) : null;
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
        {catalogCards}
      </div>

      <div className={s.collection()}>
        <div className={lab.label({ size: "xs", caps: true })}>{config.collectionTitle}</div>
        <div className="overflow-x-auto text-sm"><MathTex tex={collectionTex} /></div>
      </div>

      {finalCard}

      <button type="button" onClick={reset} className={lab.toggle({ shape: "pill" })}>
        {config.resetLabel}
      </button>
    </section>
  );
}
