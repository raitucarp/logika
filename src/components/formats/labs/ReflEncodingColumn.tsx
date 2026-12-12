"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import type { OrderPair } from "./refl-encoding-math";
import { refl as s } from "./ReflectionsLabs.styles";

export interface CrossRead {
  prefix: string;
  verdict: string;
  tex: (p: OrderPair) => string;
}

interface ReflEncodingColumnProps {
  code: "r" | "s";
  title: string;
  ruleTex: string;
  decodeHint: string;
  pairs: OrderPair[];
  rowTex: (p: OrderPair) => string;
  /** Only the R column shows how its members fare under S's reading rule. */
  crossRead?: CrossRead;
}

/** One encoding of the order: its rule, its members and the order fact each member decodes to. */
export function ReflEncodingColumn({ code, title, ruleTex, decodeHint, pairs, rowTex, crossRead }: ReflEncodingColumnProps) {
  return (
    <div className={s.column({ code })}>
      <div className={s.columnTitle({ code })}><RichMathText text={title} /></div>
      <div className={s.rule()}><MathTex tex={ruleTex} /></div>
      <p className={s.hint()}><RichMathText text={decodeHint} /></p>
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {pairs.map((p) => (
            <motion.div
              key={p.key}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className={s.memberRow()}
            >
              <div className={s.memberTex()}><MathTex tex={rowTex(p)} /></div>
              {crossRead && (
                <div className={s.crossRead()}>
                  <RichMathText text={crossRead.prefix} />
                  <MathTex tex={crossRead.tex(p)} />
                  <RichMathText text={crossRead.verdict} />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
