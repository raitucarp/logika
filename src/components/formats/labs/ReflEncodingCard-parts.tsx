"use client";

import React from "react";
import { motion } from "framer-motion";
import { size } from "lodash-es";
import type { ReflEncodingConfig } from "@/data/schema/reflections-lab";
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
} from "./refl-encoding-math";
import { LAB_BUTTONS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { refl as s } from "./ReflectionsLabs.styles";

export type Pick = "r" | "s" | null;

const VERDICT_FROM = { opacity: 0, y: 8 };

const VERDICT_TO = { opacity: 1, y: 0 };

export const REFL_ENCODING_CARD = {
  equalIcon: { className: lab.resultIcon({ isEqual: true }) },
  kuratowskiColumn: { code: "r", rowTex: kuratowskiRowTex },
  swappedColumn: { code: "s", rowTex: swappedRowTex },
  equalityRow: { className: "flex items-center gap-2.5" },
  equalityText: { className: text({ size: "sm", tone: "ink", weight: "semibold" }) },
  choosePrompt: { className: text({ size: "md", tone: "ink", weight: "semibold" }) },
} as const;

interface FaultChoiceProps {
  readonly setPick: React.Dispatch<React.SetStateAction<Pick>>;
  readonly config: ReflEncodingConfig;
  readonly pick: Pick;
  readonly reset: () => void;
}

/** Say which coding fails to tell the pairs apart. */
export function FaultChoice({ setPick, config, pick, reset }: FaultChoiceProps) {
  const codeButtons = (["r", "s"] as const).map((code) => {
    const chooseCode = () => setPick(code);
    const codeLabel = code === "r" ? config.chooseRLabel : config.chooseSLabel;
    const codeButtonClassName = lab.toggle({ active: pick === code, shape: "block", outlined: true });
    return (
      <button key={code} type={BUTTON_TYPE} onClick={chooseCode} className={codeButtonClassName}>
        <RichMathText text={codeLabel} />
      </button>
    );
  });
  const verdictLine = pick ? (
    <motion.p key={pick} initial={VERDICT_FROM} animate={VERDICT_TO} className={s.verdict()}>
      <RichMathText text={config.chooseVerdict} />
    </motion.p>
  ) : null;
  return (
    <div className={LAB_STACKS.wide}>
      <RichLine className={REFL_ENCODING_CARD.choosePrompt.className} text={config.choosePrompt} />
      <div className={s.choiceRow()}>
        {codeButtons}
        <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
          {config.resetLabel}
        </button>
      </div>
      {verdictLine}
    </div>
  );
}

interface FamilyFormulasProps {
  readonly rKeys: string[];
  readonly sKeys: string[];
  readonly pairs: OrderPair[];
  readonly config: ReflEncodingConfig;
}

/** The sets that each coding makes. */
export function FamilyFormulas({ rKeys, sKeys, pairs, config }: FamilyFormulasProps) {
  const shared = size(sharedMembers(rKeys, sKeys));
  const kuratowskiFamilyTex = familyTex("R", kuratowskiFamily(pairs));
  const swappedFamilyTex = familyTex("S", swappedFamily(pairs));
  return (
    <div className={LAB_STACKS.close}>
      <FormulaBox className={s.formula()} tex={kuratowskiFamilyTex} />
      <FormulaBox className={s.formula()} tex={swappedFamilyTex} />
      <p className={s.hint()}>
        <RichMathText text={config.sharedLabel} /> <strong>{shared}</strong>
      </p>
    </div>
  );
}
