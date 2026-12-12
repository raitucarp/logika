"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import type { SubsetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";

const SIZE_COLORS = [
  "var(--ink-muted)",
  "var(--accent-secondary)",
  "var(--accent-gold)",
  "var(--accent-primary)",
  "#a855f7",
];

export function SubsetsPowerCard({ config }: { config: SubsetsLabConfig }) {
  const [powerN, setPowerN] = useState(3);
  const activeElems = config.baseSymbols.slice(0, powerN);

  const allSubsets: string[][] = [];
  for (let m = 0; m < 1 << powerN; m++) {
    const sub: string[] = [];
    for (let i = 0; i < powerN; i++) {
      if (m & (1 << i)) sub.push(activeElems[i]);
    }
    allSubsets.push(sub);
  }

  return (
    <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
            {config.powerEyebrow}
          </span>
          <h2 className="font-display text-2xl font-bold mt-1 flex items-center gap-2">
            <Layers className="h-5 w-5" style={{ color: "var(--accent-secondary)" }} />
            <RichMathText text={config.powerTitle} />
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          {[0, 1, 2, 3, 4].map((n) => (
            <motion.button
              key={n}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setPowerN(n)}
              className="h-9 w-9 rounded-full text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: powerN === n ? "var(--accent-primary)" : "var(--bg-elevated)",
                color: powerN === n ? "#fff" : "var(--ink-primary)",
              }}
            >
              n={n}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="text-sm">
        {config.baseSetPrefix}{" "}
        <MathTex tex={`A = ${powerN === 0 ? "\\emptyset" : `\\{${activeElems.join(", ")}\\}`}`} />{" "}
        ({powerN} {config.memberUnit}) → {config.powerSetMiddle}{" "}
        <MathTex tex="\Pow{A}" />:{" "}
        <strong>
          2<sup>{powerN}</sup> = {allSubsets.length}
        </strong>{" "}
        {config.subsetSuffix}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {allSubsets.map((sub, idx) => {
          const latestElem = activeElems[powerN - 1];
          const isDoubledNew = powerN > 0 && sub.includes(latestElem);
          const accent = SIZE_COLORS[sub.length] ?? "var(--accent-primary)";
          return (
            <motion.div
              key={`${powerN}-${idx}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.02 }}
              className="rounded-xl px-3 py-2.5 text-center font-mono-code text-xs font-semibold flex flex-col items-center gap-1"
              style={{
                backgroundColor: isDoubledNew
                  ? "color-mix(in srgb, var(--accent-primary) 10%, var(--bg-canvas))"
                  : "var(--bg-canvas)",
                border: `1.5px solid ${accent}`,
              }}
            >
              <span>{sub.length === 0 ? "∅" : `{${sub.join(", ")}}`}</span>
              <span className="text-[10px] font-sans font-normal" style={{ color: "var(--ink-muted)" }}>
                {sub.length} {config.sizeSuffix}
                {isDoubledNew ? ` · ${config.newTagPrefix}${latestElem})` : ""}
              </span>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
