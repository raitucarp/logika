"use client";

import { times } from "lodash-es";
import React, { useState } from "react";
import { motion, type Transition } from "framer-motion";
import { Layers } from "lucide-react";
import type { SubsetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { subsetsPower as s } from "./SubsetsPowerCard.styles";

const SUBSET_SIZES = [0, 1, 2, 3, 4] as const;
const TAP_SHRINK = { scale: 0.92 };
const ENTRY_FROM = { opacity: 0, scale: 0.9 };
const ENTRY_TO = { opacity: 1, scale: 1 };

export function SubsetsPowerCard({ config }: { readonly config: SubsetsLabConfig }) {
  const [powerN, setPowerN] = useState(3);
  const activeElems = config.baseSymbols.slice(0, powerN);

  /** Every subset, ordered by bitmask: bit i set ⇒ activeElems[i] is a member. */
  const allSubsets = times(1 << powerN, (mask) => activeElems.filter((_, i) => mask & (1 << i)));

  const sizeButtons = [0, 1, 2, 3, 4].map((n) => {
    const chooseSize = () => setPowerN(n);
    return (
      <motion.button
        key={n}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={chooseSize}
        className={lab.toggle({ active: powerN === n, shape: "circle" })}
      >
        n={n}
      </motion.button>
    );
  });
  const baseSetTex = `A = ${powerN === 0 ? "\\emptyset" : `\\{${activeElems.join(", ")}\\}`}`;
  const subsetTiles = allSubsets.map((sub, idx) => {
    const latestElem = activeElems[powerN - 1];
    const isDoubledNew = powerN > 0 && sub.includes(latestElem);
    const tileDelay: Transition = { delay: idx * 0.02 };
    const subsetText = sub.length === 0 ? "∅" : `{${sub.join(", ")}}`;
    const size = SUBSET_SIZES[sub.length] ?? 4;
    const newTag = isDoubledNew ? ` · ${config.newTagPrefix}${latestElem})` : "";
    return (
      <motion.div
        key={`${powerN}-${idx}`}
        initial={ENTRY_FROM}
        animate={ENTRY_TO}
        transition={tileDelay}
        className={s.subset({ size, fresh: isDoubledNew })}
      >
        <span>{subsetText}</span>
        <span className={s.meta()}>
          {sub.length} {config.sizeSuffix}
          {newTag}
        </span>
      </motion.div>
    );
  });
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
          {sizeButtons}
        </div>
      </div>

      <div className="text-sm">
        {config.baseSetPrefix}{" "}
        <MathTex tex={baseSetTex} />{" "}
        ({powerN} {config.memberUnit}) → {config.powerSetMiddle}{" "}
        <MathTex tex="\Pow{A}" />:{" "}
        <strong>
          2<sup>{powerN}</sup> = {allSubsets.length}
        </strong>{" "}
        {config.subsetSuffix}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {subsetTiles}
      </div>
    </section>
  );
}
