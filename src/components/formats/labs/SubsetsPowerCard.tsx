"use client";

import { times } from "lodash-es";
import React, { useState } from "react";
import { motion, type Transition } from "framer-motion";
import { Layers } from "lucide-react";
import type { SubsetsLabConfig } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { subsetsPower as s } from "./SubsetsPowerCard.styles";

const SUBSET_SIZES = [0, 1, 2, 3, 4] as const;
const TAP_SHRINK = { scale: 0.92 };
const ENTRY_FROM = { opacity: 0, scale: 0.9 };
const ENTRY_TO = { opacity: 1, scale: 1 };

const SUBSETS_POWER_CARD = {
  powerTitle: { className: lab.title({ className: "flex items-center gap-2" }) },
  titleIcon: { className: "h-5 w-5 text-secondary" },
  sizes: { className: "flex items-center gap-1.5" },
  baseSet: { className: "text-sm" },
  power: { tex: "\\Pow{A}" },
  subsetGrid: { className: "grid grid-cols-2 gap-2.5 sm:grid-cols-4" },
} as const;

interface PowerSentenceProps {
  readonly powerN: number;
  readonly activeElems: string[];
  readonly config: SubsetsLabConfig;
  readonly allSubsets: string[][];
}

/** The base set, and how many subsets it has. */
function PowerSentence({ powerN, activeElems, config, allSubsets }: PowerSentenceProps) {
  const baseSetTex = `A = ${powerN === 0 ? "\\emptyset" : `\\{${activeElems.join(", ")}\\}`}`;
  return (
    <div {...SUBSETS_POWER_CARD.baseSet}>
      {config.baseSetPrefix} <MathTex tex={baseSetTex} /> ({powerN} {config.memberUnit}) → {config.powerSetMiddle}{" "}
      <MathTex {...SUBSETS_POWER_CARD.power} />:{" "}
      <strong>
        2<sup>{powerN}</sup> = {allSubsets.length}
      </strong>{" "}
      {config.subsetSuffix}
    </div>
  );
}

interface SubsetTileProps {
  readonly activeElems: string[];
  readonly powerN: number;
  readonly sub: string[];
  readonly idx: number;
  readonly config: SubsetsLabConfig;
}

/** One subset of the base set. */
function SubsetTile({ activeElems, powerN, sub, idx, config }: SubsetTileProps) {
  const latestElem = activeElems[powerN - 1];
  const isDoubledNew = powerN > 0 && sub.includes(latestElem);
  const tileDelay: Transition = { delay: idx * 0.02 };
  const subsetText = sub.length === 0 ? "∅" : `{${sub.join(", ")}}`;
  const size = SUBSET_SIZES[sub.length] ?? 4;
  const newTag = isDoubledNew ? ` · ${config.newTagPrefix}${latestElem})` : "";
  return (
    <motion.div initial={ENTRY_FROM} animate={ENTRY_TO} transition={tileDelay} className={s.subset({ size, fresh: isDoubledNew })}>
      <span>{subsetText}</span>
      <span className={s.meta()}>
        {sub.length} {config.sizeSuffix}
        {newTag}
      </span>
    </motion.div>
  );
}

export function SubsetsPowerCard({ config }: { readonly config: SubsetsLabConfig }) {
  const [powerN, setPowerN] = useState(3);
  const activeElems = config.baseSymbols.slice(0, powerN);

  /** Every subset, ordered by bitmask: bit i set ⇒ activeElems[i] is a member. */
  const allSubsets = times(1 << powerN, (mask) => activeElems.filter((_, i) => mask & (1 << i)));

  const sizeButtons = [0, 1, 2, 3, 4].map((n) => {
    const chooseSize = () => setPowerN(n);
    const sizeButtonClassName = lab.toggle({ active: powerN === n, shape: "circle" });
    return (
      <motion.button key={n} type={BUTTON_TYPE} whileTap={TAP_SHRINK} onClick={chooseSize} className={sizeButtonClassName}>
        n={n}
      </motion.button>
    );
  });

  const subsetTiles = allSubsets.map((sub, idx) => {
    const subsetKey = `${powerN}-${idx}`;
    return <SubsetTile key={subsetKey} activeElems={activeElems} powerN={powerN} sub={sub} idx={idx} config={config} />;
  });
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <div>
          <span className={LAB_EYEBROWS.secondary}>{config.powerEyebrow}</span>
          <h2 {...SUBSETS_POWER_CARD.powerTitle}>
            <Layers {...SUBSETS_POWER_CARD.titleIcon} />
            <RichMathText text={config.powerTitle} />
          </h2>
        </div>
        <div {...SUBSETS_POWER_CARD.sizes}>{sizeButtons}</div>
      </div>

      <PowerSentence powerN={powerN} activeElems={activeElems} config={config} allSubsets={allSubsets} />

      <div {...SUBSETS_POWER_CARD.subsetGrid}>{subsetTiles}</div>
    </section>
  );
}
