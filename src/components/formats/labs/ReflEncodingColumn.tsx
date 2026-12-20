"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import type { OrderPair } from "./refl-encoding-math";
import { LAB_STACKS } from "./lab-looks";
import { refl as s } from "./ReflectionsLabs.styles";

export interface CrossRead {
  readonly prefix: string;
  readonly verdict: string;
  readonly tex: (p: OrderPair) => string;
}

interface ReflEncodingColumnProps {
  readonly code: "r" | "s";
  readonly title: string;
  readonly ruleTex: string;
  readonly decodeHint: string;
  readonly pairs: OrderPair[];
  readonly rowTex: (p: OrderPair) => string;
  /** Only the R column shows how its members fare under S's reading rule. */
  readonly crossRead?: CrossRead;
}

const ENTRY_FROM = { opacity: 0, y: -6 };
const ENTRY_TO = { opacity: 1, y: 0 };
const EXIT_TO = { opacity: 0, y: 6 };

const REFL_ENCODING_COLUMN = {
  member: { layout: true, initial: ENTRY_FROM, animate: ENTRY_TO, exit: EXIT_TO, className: s.memberRow() },
  memberMotion: { initial: false },
} as const;

/** One encoding of the order: its rule, its members and the order fact each member decodes to. */
export function ReflEncodingColumn({ code, title, ruleTex, decodeHint, pairs, rowTex, crossRead }: ReflEncodingColumnProps) {
  const memberRows = pairs.map((p) => {
    const crossReadLine = crossRead ? (
      <div className={s.crossRead()}>
        <RichMathText text={crossRead.prefix} />
        <MathTex tex={crossRead.tex(p)} />
        <RichMathText text={crossRead.verdict} />
      </div>
    ) : null;
    return (
      <motion.div key={p.key} {...REFL_ENCODING_COLUMN.member}>
        <FormulaBox className={s.memberTex()} tex={rowTex(p)} />
        {crossReadLine}
      </motion.div>
    );
  });
  return (
    <div className={s.column({ code })}>
      <div className={s.columnTitle({ code })}>
        <RichMathText text={title} />
      </div>
      <FormulaBox className={s.rule()} tex={ruleTex} />
      <RichLine className={s.hint()} text={decodeHint} />
      <div className={LAB_STACKS.regular}>
        <AnimatePresence {...REFL_ENCODING_COLUMN.memberMotion}>{memberRows}</AnimatePresence>
      </div>
    </div>
  );
}
