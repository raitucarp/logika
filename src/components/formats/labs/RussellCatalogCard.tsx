"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { constant, every, filter, has, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { RussellCatalogConfiguration, RussellCatalogSet } from "@/data/schema/russell-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { russell as russellStyles } from "./RussellLabs.styles";
import { cardState, CatalogCard, RUSSELL_CATALOG_CARD, Verdicts } from "./russell-catalog-card-parts";

type Pick = "self" | "notSelf";
type FinalPick = "self" | "notSelf" | null;
const ENTRY_FROM = { opacity: 0, y: 12 };
const ENTRY_TO = { opacity: 1, y: 0 };

interface RussellCatalogCardProps {
  readonly configuration: RussellCatalogConfiguration;
}

export function RussellCatalogCard({ configuration }: RussellCatalogCardProps) {
  const [verdicts, setVerdicts] = useState<Verdicts>({});
  const [finalPick, setFinalPick] = useState<FinalPick>(null);

  const mark = (id: string, hasSaidSelf: boolean) => {
    const updateVerdicts = (previous: Verdicts) => ({ ...previous, [id]: hasSaidSelf });
    return setVerdicts(updateVerdicts);
  };
  const isInVerdicts = ({ id }: RussellCatalogSet) => has(verdicts, id);
  const answered = filter(configuration.sets, isInVerdicts);
  const isRight = (set: RussellCatalogSet) => cardState(set, verdicts) === "right";
  const isAllRight = every(configuration.sets, isRight);
  const isDeniedSet = ({ id }: RussellCatalogSet) => verdicts[id] === false;
  const collected = filter(configuration.sets, isDeniedSet);
  const collectionTex = `${configuration.collectionTexPrefix} \\{ ${map(collected, "tex").join(",\\; ")} \\}`;

  const finalNote = match(finalPick)
    .with("self", constant(configuration.finalSelfNote))
    .with("notSelf", constant(configuration.finalNotSelfNote))
    .with(null, constant(null))
    .exhaustive();

  function reset() {
    setVerdicts({});
    setFinalPick(null);
  }
  const renderCatalogCard = (set: RussellCatalogSet) => (
    <CatalogCard key={set.id} set={set} verdicts={verdicts} mark={mark} configuration={configuration} />
  );

  const catalogCards = configuration.sets.map(renderCatalogCard);
  const renderFinalButton = (pick: Pick) => {
    const pickFinal = () => setFinalPick(pick);
    const finalLabel = pick === "self" ? configuration.selfLabel : configuration.notSelfLabel;
    const finalButtonClassName = lab.toggle({ active: finalPick === pick, shape: "pill" });
    return (
      <button key={pick} type={BUTTON_TYPE} onClick={pickFinal} className={finalButtonClassName}>
        <RichMathText text={finalLabel} />
      </button>
    );
  };
  const finalButtons = (["self", "notSelf"] as const).map(renderFinalButton);
  const finalNoteText = finalNote ? <RichLine className={russellStyles.note()} text={finalNote} /> : null;
  const finalCard = isAllRight ? (
    <motion.div initial={ENTRY_FROM} animate={ENTRY_TO} className={russellStyles.finalCard()}>
      <RichLine className={RUSSELL_CATALOG_CARD.finalPrompt.className} text={configuration.finalPrompt} />
      <FormulaBox className={russellStyles.setTex()} tex={configuration.finalCardTex} />
      <div className={russellStyles.choiceRow()}>{finalButtons}</div>
      {finalNoteText}
    </motion.div>
  ) : null;
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={configuration.eyebrow} title={configuration.title} look={lab.eyebrow()} />
        <span className={LAB_BADGES.hint}>
          {configuration.progressLabel} {size(answered)}/{size(configuration.sets)}
        </span>
      </div>
      <RichLine className={LAB_LOOKS.intro} text={configuration.intro} />

      <div className={russellStyles.catalogGrid()}>{catalogCards}</div>

      <div className={russellStyles.collection()}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.collectionTitle}</div>
        <FormulaBox className={RUSSELL_CATALOG_CARD.collection.className} tex={collectionTex} />
      </div>

      {finalCard}

      <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
        {configuration.resetLabel}
      </button>
    </section>
  );
}
