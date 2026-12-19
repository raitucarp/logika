"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import type { OrderPair } from "./refl-encoding-math";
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
      <motion.div
        key={p.key}
        layout
        initial={ENTRY_FROM}
        animate={ENTRY_TO}
        exit={EXIT_TO}
        className={s.memberRow()}
      >
        <div className={s.memberTex()}><MathTex tex={rowTex(p)} /></div>
        {crossReadLine}
      </motion.div>
    );
  });
  return (
    <div className={s.column({ code })}>
      <div className={s.columnTitle({ code })}><RichMathText text={title} /></div>
      <div className={s.rule()}><MathTex tex={ruleTex} /></div>
      <p className={s.hint()}><RichMathText text={decodeHint} /></p>
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {memberRows}
        </AnimatePresence>
      </div>
    </div>
  );
}
