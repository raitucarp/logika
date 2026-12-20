"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { LabChallengeConfiguration, SubsetsLabConfiguration } from "@/data/topic-schema";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { PowerSet3DLattice } from "./PowerSet3DLattice";
import { SubsetsPowerCard } from "./SubsetsPowerCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { text } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import { LAB_BADGES, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";

function maskLabel(mask: number, symbols: string[]) {
  const isInMask = (_: string, index: number) => mask & (1 << index);
  const items = symbols.slice(0, 3).filter(isInMask);
  return items.length === 0 ? "∅" : `{${items.join(", ")}}`;
}

const TAP_SHRINK = { scale: 0.93 };

const SUBSETS_LABS = {
  latticeHead: { className: joinClassNames(lab.headerRow(), "gap-2") },
  latticeEyebrow: { className: lab.eyebrow({ caps: false }) },
  instruction: { className: text({ size: "sm", leading: "none" }) },
  maskGrid: { className: "grid grid-cols-4 gap-2 sm:grid-cols-8" },
} as const;

interface SubsetsLabsProps {
  readonly configuration?: SubsetsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function SubsetsLabs({ configuration, challenge }: SubsetsLabsProps) {
  const [activeMask, setActiveMask] = useState(3);
  if (!configuration) return null;
  const renderMaskButton = (mask: number) => {
    const chooseMask = () => setActiveMask(mask);
    const maskButtonClassName = lab.toggle({ active: activeMask === mask, shape: "tile" });
    return (
      <motion.button
        key={mask}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={chooseMask}
        className={maskButtonClassName}
      >
        {maskLabel(mask, configuration.baseSymbols)}
      </motion.button>
    );
  };

  const maskButtons = [0, 1, 2, 3, 4, 5, 6, 7].map(renderMaskButton);
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <section className={LAB_LOOKS.ambientCard}>
        <div {...SUBSETS_LABS.latticeHead}>
          <div>
            <span {...SUBSETS_LABS.latticeEyebrow}>{configuration.latticeEyebrow}</span>
            <h2 className={lab.title()}>{configuration.latticeTitle}</h2>
          </div>
          <span className={LAB_BADGES.selection}>
            {configuration.selectionPrefix} {maskLabel(activeMask, configuration.baseSymbols)}
          </span>
        </div>

        <PowerSet3DLattice
          activeMask={activeMask}
          onSelectMask={setActiveMask}
          hint={configuration.latticeHint}
          inspectPrefix={configuration.latticeInspectPrefix}
        />

        <p {...SUBSETS_LABS.instruction}>{configuration.instruction}</p>

        <div {...SUBSETS_LABS.maskGrid}>{maskButtons}</div>
      </section>

      <SubsetsPowerCard configuration={configuration} />
      {challengeCard}
    </div>
  );
}
