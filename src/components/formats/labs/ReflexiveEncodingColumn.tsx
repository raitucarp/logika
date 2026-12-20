"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import type { OrderPair } from "./reflexive-encoding-math";
import { LAB_STACKS } from "./lab-looks";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";

export interface CrossRead {
  readonly prefix: string;
  readonly verdict: string;
  readonly tex: (pair: OrderPair) => string;
}

interface ReflexiveEncodingColumnProps {
  readonly code: "r" | "s";
  readonly title: string;
  readonly ruleTex: string;
  readonly decodeHint: string;
  readonly pairs: OrderPair[];
  readonly rowTex: (pair: OrderPair) => string;
  /** Only the R column shows how its members fare under S's reading rule. */
  readonly crossRead?: CrossRead;
}

const ENTRY_FROM = { opacity: 0, y: -6 };
const ENTRY_TO = { opacity: 1, y: 0 };
const EXIT_TO = { opacity: 0, y: 6 };

const REFLEXIVE_ENCODING_COLUMN = {
  member: {
    layout: true,
    initial: ENTRY_FROM,
    animate: ENTRY_TO,
    exit: EXIT_TO,
    className: otherReflexive.memberRow(),
  },
  memberMotion: { initial: false },
} as const;

/** One encoding of the order: its rule, its members and the order fact each member decodes to. */
export function ReflexiveEncodingColumn({
  code,
  title,
  ruleTex,
  decodeHint,
  pairs,
  rowTex,
  crossRead,
}: ReflexiveEncodingColumnProps) {
  const renderMemberRow = (pair: OrderPair) => {
    const crossReadLine = crossRead ? (
      <div className={otherReflexive.crossRead()}>
        <RichMathText text={crossRead.prefix} />
        <MathTex tex={crossRead.tex(pair)} />
        <RichMathText text={crossRead.verdict} />
      </div>
    ) : null;
    return (
      <motion.div key={pair.key} {...REFLEXIVE_ENCODING_COLUMN.member}>
        <FormulaBox className={otherReflexive.memberTex()} tex={rowTex(pair)} />
        {crossReadLine}
      </motion.div>
    );
  };
  const memberRows = pairs.map(renderMemberRow);
  return (
    <div className={otherReflexive.column({ code })}>
      <div className={otherReflexive.columnTitle({ code })}>
        <RichMathText text={title} />
      </div>
      <FormulaBox className={otherReflexive.rule()} tex={ruleTex} />
      <RichLine className={otherReflexive.hint()} text={decodeHint} />
      <div className={LAB_STACKS.regular}>
        <AnimatePresence {...REFLEXIVE_ENCODING_COLUMN.memberMotion}>{memberRows}</AnimatePresence>
      </div>
    </div>
  );
}
