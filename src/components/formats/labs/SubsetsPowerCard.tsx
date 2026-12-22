"use client";

import { times } from "lodash-es";
import { useState } from "react";
import { motion } from "motion/react";
import { PiStackBold } from "react-icons/pi";
import type { SubsetsLabConfiguration } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { SubsetTile } from "./subsets-power-card-tile";
const TAP_SHRINK = { scale: 0.92 };

const SUBSETS_POWER_CARD = {
  powerTitle: { className: lab.title({ className: "flex items-center gap-2" }) },
  titleIcon: { className: "h-5 w-5 text-secondary" },
  sizes: { className: "flex items-center gap-1.5" },
  baseSet: { className: "text-sm" },
  power: { tex: "\\Pow{A}" },
  subsetGrid: { className: "grid grid-cols-2 gap-2.5 sm:grid-cols-4" },
} as const;

interface PowerSentenceProps {
  readonly baseSize: number;
  readonly activeElements: string[];
  readonly configuration: SubsetsLabConfiguration;
  readonly allSubsets: string[][];
}

/** The base set, and how many subsets it has. */
function PowerSentence({ baseSize, activeElements, configuration, allSubsets }: PowerSentenceProps) {
  const baseSetTex = `A = ${baseSize === 0 ? "\\emptyset" : `\\{${activeElements.join(", ")}\\}`}`;
  return (
    <div {...SUBSETS_POWER_CARD.baseSet}>
      {configuration.baseSetPrefix} <MathTex tex={baseSetTex} /> ({baseSize} {configuration.memberUnit}) →{" "}
      {configuration.powerSetMiddle} <MathTex {...SUBSETS_POWER_CARD.power} />:{" "}
      <strong>
        2<sup>{baseSize}</sup> = {allSubsets.length}
      </strong>{" "}
      {configuration.subsetSuffix}
    </div>
  );
}

interface SubsetsPowerCardProps {
  readonly configuration: SubsetsLabConfiguration;
}

export function SubsetsPowerCard({ configuration }: SubsetsPowerCardProps) {
  const [baseSize, setBaseSize] = useState(3);
  const activeElements = configuration.baseSymbols.slice(0, baseSize);
  const createAllSubset = (mask: number) => {
    const isInMask = (_: string, index: number) => mask & (1 << index);
    return activeElements.filter(isInMask);
  };

  /** Every subset, ordered by bitmask: bit i set ⇒ activeElems[i] is a member. */
  const allSubsets = times(1 << baseSize, createAllSubset);
  const renderSizeButton = (sizeOption: number) => {
    const chooseSize = () => setBaseSize(sizeOption);
    const sizeButtonClassName = lab.toggle({ active: baseSize === sizeOption, shape: "circle" });
    return (
      <motion.button
        key={sizeOption}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={chooseSize}
        className={sizeButtonClassName}
      >
        n={sizeOption}
      </motion.button>
    );
  };

  const sizeButtons = [0, 1, 2, 3, 4].map(renderSizeButton);
  const renderSubsetTile = (sub: string[], index: number) => {
    const subsetKey = `${baseSize}-${index}`;
    return (
      <SubsetTile
        key={subsetKey}
        activeElements={activeElements}
        baseSize={baseSize}
        sub={sub}
        index={index}
        configuration={configuration}
      />
    );
  };

  const subsetTiles = allSubsets.map(renderSubsetTile);
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <div>
          <span className={LAB_EYEBROWS.secondary}>{configuration.powerEyebrow}</span>
          <h2 {...SUBSETS_POWER_CARD.powerTitle}>
            <PiStackBold {...SUBSETS_POWER_CARD.titleIcon} />
            <RichMathText text={configuration.powerTitle} />
          </h2>
        </div>
        <div {...SUBSETS_POWER_CARD.sizes}>{sizeButtons}</div>
      </div>

      <PowerSentence
        baseSize={baseSize}
        activeElements={activeElements}
        configuration={configuration}
        allSubsets={allSubsets}
      />

      <div {...SUBSETS_POWER_CARD.subsetGrid}>{subsetTiles}</div>
    </section>
  );
}
