"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { isEmpty, join, map, size } from "lodash-es";
import type { ReflexiveEncodingConfiguration } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { toggleMember } from "./pairs-math";
import { kuratowskiKeys, orderPairs, pickPairs, swappedKeys, type OrderPair } from "./reflexive-encoding-math";
import { LAB_BADGES, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";
import { type Pick, FaultChoice, FamilyFormulas } from "./ReflexiveEncodingCard-parts";
import { CodeColumns, EqualityBanner } from "./reflexive-encoding-card-parts";

const TAP_SHRINK = { scale: 0.94 };

interface ReflexiveEncodingCardProps {
  readonly configuration: ReflexiveEncodingConfiguration;
}

/** Experiment 1: the same order on ℕ, encoded with ⟨·,·⟩ and with ‖·,·‖, gives two different sets. */
export function ReflexiveEncodingCard({ configuration }: ReflexiveEncodingCardProps) {
  const all = useMemo(() => orderPairs(configuration.numbers), [configuration.numbers]);
  const [keys, setKeys] = useState<string[]>(configuration.defaultPairs);
  const [pick, setPick] = useState<Pick>(null);

  const pairs = pickPairs(all, keys);
  const kuratowskiCodes = kuratowskiKeys(pairs);
  const swappedCodes = swappedKeys(pairs);
  const writeInequality = ({ smaller, larger }: OrderPair) => `${smaller} < ${larger}`;

  const readingTex = isEmpty(pairs) ? "\\emptyset" : join(map(pairs, writeInequality), ",\\; ");

  function reset() {
    setKeys(configuration.defaultPairs);
    setPick(null);
  }
  const renderPairButton = ({ key, smaller, larger }: OrderPair) => {
    const togglePair = () => {
      const updateKeys = (previous: string[]) => toggleMember(previous, key);
      return setKeys(updateKeys);
    };
    const pairButtonClassName = lab.memberToggle({ active: keys.includes(key), shape: "mono", fill: "secondary" });
    const pairTex = `${smaller} < ${larger}`;
    return (
      <motion.button
        key={key}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={togglePair}
        className={pairButtonClassName}
      >
        <MathTex tone={mathToneOn(keys.includes(key))} tex={pairTex} />
      </motion.button>
    );
  };

  const pairButtons = all.map(renderPairButton);

  const readingNote = isEmpty(pairs) ? configuration.emptyNote : configuration.sameReadingNote;

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={configuration.eyebrow} title={configuration.title} look={lab.eyebrow()} />
        <span className={LAB_BADGES.selection}>
          {size(pairs)}/{size(all)}
        </span>
      </div>
      <RichLine className={LAB_LOOKS.intro} text={configuration.intro} />

      <div className={LAB_STACKS.regular}>
        <div className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={configuration.pickLabel} />
        </div>
        <div className={otherReflexive.pickRow()}>{pairButtons}</div>
      </div>

      <CodeColumns configuration={configuration} pairs={pairs} />

      <div className={LAB_STACKS.regular}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.readingTitle}</div>
        <FormulaBox className={otherReflexive.formula()} tex={readingTex} />
        <RichLine className={otherReflexive.hint()} text={readingNote} />
      </div>

      <EqualityBanner configuration={configuration} kuratowskiCodes={kuratowskiCodes} swappedCodes={swappedCodes} />
      <FamilyFormulas
        kuratowskiKeys={kuratowskiCodes}
        swappedKeys={swappedCodes}
        pairs={pairs}
        configuration={configuration}
      />

      <FaultChoice setPick={setPick} configuration={configuration} pick={pick} reset={reset} />
    </section>
  );
}
