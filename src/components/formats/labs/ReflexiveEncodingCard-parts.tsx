"use client";

import React from "react";
import { motion } from "framer-motion";
import { size } from "lodash-es";
import type { ReflexiveEncodingConfiguration } from "@/data/schema/reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import {
  familyTex,
  kuratowskiFamily,
  kuratowskiRowTex,
  sharedMembers,
  swappedFamily,
  swappedRowTex,
  type OrderPair,
} from "./reflexive-encoding-math";
import { LAB_BUTTONS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";

type Code = "s" | "r";

export type Pick = "r" | "s" | null;

const VERDICT_FROM = { opacity: 0, y: 8 };

const VERDICT_TO = { opacity: 1, y: 0 };

export const REFLEXIVE_ENCODING_CARD = {
  equalIcon: { className: lab.resultIcon({ isEqual: true }) },
  kuratowskiColumn: { code: "r", rowTex: kuratowskiRowTex },
  swappedColumn: { code: "s", rowTex: swappedRowTex },
  equalityRow: { className: "flex items-center gap-2.5" },
  equalityText: { className: text({ size: "sm", tone: "ink", weight: "semibold" }) },
  choosePrompt: { className: text({ size: "md", tone: "ink", weight: "semibold" }) },
} as const;

interface FaultChoiceProps {
  readonly setPick: React.Dispatch<React.SetStateAction<Pick>>;
  readonly configuration: ReflexiveEncodingConfiguration;
  readonly pick: Pick;
  readonly reset: () => void;
}

/** Say which coding fails to tell the pairs apart. */
export function FaultChoice({ setPick, configuration, pick, reset }: FaultChoiceProps) {
  const renderCodeButton = (code: Code) => {
    const chooseCode = () => setPick(code);
    const codeLabel = code === "r" ? configuration.chooseFirstRelationLabel : configuration.chooseSecondRelationLabel;
    const codeButtonClassName = lab.toggle({ active: pick === code, shape: "block", outlined: true });
    return (
      <button key={code} type={BUTTON_TYPE} onClick={chooseCode} className={codeButtonClassName}>
        <RichMathText text={codeLabel} />
      </button>
    );
  };
  const codeButtons = (["r", "s"] as const).map(renderCodeButton);
  const verdictLine = pick ? (
    <motion.p key={pick} initial={VERDICT_FROM} animate={VERDICT_TO} className={otherReflexive.verdict()}>
      <RichMathText text={configuration.chooseVerdict} />
    </motion.p>
  ) : null;
  return (
    <div className={LAB_STACKS.wide}>
      <RichLine className={REFLEXIVE_ENCODING_CARD.choosePrompt.className} text={configuration.choosePrompt} />
      <div className={otherReflexive.choiceRow()}>
        {codeButtons}
        <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
          {configuration.resetLabel}
        </button>
      </div>
      {verdictLine}
    </div>
  );
}

interface FamilyFormulasProps {
  readonly kuratowskiKeys: string[];
  readonly swappedKeys: string[];
  readonly pairs: OrderPair[];
  readonly configuration: ReflexiveEncodingConfiguration;
}

/** The sets that each coding makes. */
export function FamilyFormulas({ kuratowskiKeys, swappedKeys, pairs, configuration }: FamilyFormulasProps) {
  const shared = size(sharedMembers(kuratowskiKeys, swappedKeys));
  const kuratowskiFamilyTex = familyTex("R", kuratowskiFamily(pairs));
  const swappedFamilyTex = familyTex("S", swappedFamily(pairs));
  return (
    <div className={LAB_STACKS.close}>
      <FormulaBox className={otherReflexive.formula()} tex={kuratowskiFamilyTex} />
      <FormulaBox className={otherReflexive.formula()} tex={swappedFamilyTex} />
      <p className={otherReflexive.hint()}>
        <RichMathText text={configuration.sharedLabel} /> <strong>{shared}</strong>
      </p>
    </div>
  );
}
