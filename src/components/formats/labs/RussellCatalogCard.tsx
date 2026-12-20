"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { every, filter, has, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { RussellCatalogConfig, RussellCatalogSet } from "@/data/schema/russell-lab";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS } from "./lab-looks";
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

const RUSSELL_CATALOG_CARD = {
  setName: { className: text({ size: "sm" }) },
  finalPrompt: { className: text({ size: "md", tone: "ink", weight: "semibold" }) },
  collection: { className: "overflow-x-auto text-sm" },
} as const;

interface CatalogCardProps {
  readonly set: RussellCatalogSet;
  readonly verdicts: Verdicts;
  readonly mark: (id: string, hasSaidSelf: boolean) => void;
  readonly config: RussellCatalogConfig;
}

/** One catalogue: does it list itself? */
function CatalogCard({ set, verdicts, mark, config }: CatalogCardProps) {
  const state = cardState(set, verdicts);
  const answerButtons = ([true, false] as const).map((hasSaidSelf) => {
    const markAnswer = () => mark(set.id, hasSaidSelf);
    const answerLabel = hasSaidSelf ? config.selfLabel : config.notSelfLabel;
    const answerButtonClassName = lab.toggle({ active: verdicts[set.id] === hasSaidSelf, shape: "pill" });
    return (
      <motion.button
        key={String(hasSaidSelf)}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={markAnswer}
        className={answerButtonClassName}
      >
        <RichMathText text={answerLabel} />
      </motion.button>
    );
  });
  const feedbackPrefix = state === "right" ? config.rightPrefix : config.wrongPrefix;
  const answerFeedbackClassName = s.feedback({ ok: state === "right" });
  const feedbackNote =
    state !== "open" ? (
      <p className={answerFeedbackClassName}>
        <strong>{feedbackPrefix}</strong> <RichMathText text={set.why} />
      </p>
    ) : null;
  return (
    <div className={s.setCard({ state })}>
      <FormulaBox className={s.setTex()} tex={set.tex} />
      <RichLine className={RUSSELL_CATALOG_CARD.setName.className} text={set.name} />
      <div className={s.choiceRow()}>{answerButtons}</div>
      {feedbackNote}
    </div>
  );
}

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

  const catalogCards = config.sets.map((set) => <CatalogCard key={set.id} set={set} verdicts={verdicts} mark={mark} config={config} />);
  const finalButtons = (["self", "notSelf"] as const).map((pick) => {
    const pickFinal = () => setFinalPick(pick);
    const finalLabel = pick === "self" ? config.selfLabel : config.notSelfLabel;
    const finalButtonClassName = lab.toggle({ active: finalPick === pick, shape: "pill" });
    return (
      <button key={pick} type={BUTTON_TYPE} onClick={pickFinal} className={finalButtonClassName}>
        <RichMathText text={finalLabel} />
      </button>
    );
  });
  const finalNoteText = finalNote ? <RichLine className={s.note()} text={finalNote} /> : null;
  const finalCard = isAllRight ? (
    <motion.div initial={ENTRY_FROM} animate={ENTRY_TO} className={s.finalCard()}>
      <RichLine className={RUSSELL_CATALOG_CARD.finalPrompt.className} text={config.finalPrompt} />
      <FormulaBox className={s.setTex()} tex={config.finalCardTex} />
      <div className={s.choiceRow()}>{finalButtons}</div>
      {finalNoteText}
    </motion.div>
  ) : null;
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={config.eyebrow} title={config.title} look={lab.eyebrow()} />
        <span className={LAB_BADGES.hint}>
          {config.progressLabel} {size(answered)}/{size(config.sets)}
        </span>
      </div>
      <RichLine className={LAB_LOOKS.intro} text={config.intro} />

      <div className={s.catalogGrid()}>{catalogCards}</div>

      <div className={s.collection()}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.collectionTitle}</div>
        <FormulaBox className={RUSSELL_CATALOG_CARD.collection.className} tex={collectionTex} />
      </div>

      {finalCard}

      <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
        {config.resetLabel}
      </button>
    </section>
  );
}
