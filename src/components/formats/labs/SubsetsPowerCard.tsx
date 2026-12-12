"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import type { SubsetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { subsetsPower as s } from "./SubsetsPowerCard.styles";

type SubsetSize = 0 | 1 | 2 | 3 | 4;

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
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.powerEyebrow}</span>
          <h2 className={lab.title({ className: "flex items-center gap-2" })}>
            <Layers className="h-5 w-5 text-secondary" />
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
              className={lab.toggle({ active: powerN === n, shape: "circle" })}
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

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {allSubsets.map((sub, idx) => {
          const latestElem = activeElems[powerN - 1];
          const isDoubledNew = powerN > 0 && sub.includes(latestElem);
          return (
            <motion.div
              key={`${powerN}-${idx}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.02 }}
              className={s.subset({ size: Math.min(sub.length, 4) as SubsetSize, fresh: isDoubledNew })}
            >
              <span>{sub.length === 0 ? "∅" : `{${sub.join(", ")}}`}</span>
              <span className={s.meta()}>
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
