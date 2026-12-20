"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { LabChallengeConfig, SubsetsLabConfig } from "@/data/topic-schema";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { PowerSet3DLattice } from "./PowerSet3DLattice";
import { SubsetsPowerCard } from "./SubsetsPowerCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { LAB_BADGES, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";

function maskLabel(m: number, syms: string[]) {
  const items = syms.slice(0, 3).filter((_, i) => m & (1 << i));
  return items.length === 0 ? "∅" : `{${items.join(", ")}}`;
}

const TAP_SHRINK = { scale: 0.93 };

const SUBSETS_LABS = {
  latticeHead: { className: cn(lab.headerRow(), "gap-2") },
  latticeEyebrow: { className: lab.eyebrow({ caps: false }) },
  instruction: { className: text({ size: "sm", leading: "none" }) },
  maskGrid: { className: "grid grid-cols-4 gap-2 sm:grid-cols-8" },
} as const;

export function SubsetsLabs({ config, challenge }: { readonly config?: SubsetsLabConfig; readonly challenge?: LabChallengeConfig }) {
  const [activeMask, setActiveMask] = useState(3);
  if (!config) return null;

  const maskButtons = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => {
    const chooseMask = () => setActiveMask(m);
    const maskButtonClassName = lab.toggle({ active: activeMask === m, shape: "tile" });
    return (
      <motion.button key={m} type={BUTTON_TYPE} whileTap={TAP_SHRINK} onClick={chooseMask} className={maskButtonClassName}>
        {maskLabel(m, config.baseSymbols)}
      </motion.button>
    );
  });
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <section className={LAB_LOOKS.ambientCard}>
        <div {...SUBSETS_LABS.latticeHead}>
          <div>
            <span {...SUBSETS_LABS.latticeEyebrow}>{config.latticeEyebrow}</span>
            <h2 className={lab.title()}>{config.latticeTitle}</h2>
          </div>
          <span className={LAB_BADGES.selection}>
            {config.selectionPrefix} {maskLabel(activeMask, config.baseSymbols)}
          </span>
        </div>

        <PowerSet3DLattice
          activeMask={activeMask}
          onSelectMask={setActiveMask}
          hint={config.latticeHint}
          inspectPrefix={config.latticeInspectPrefix}
        />

        <p {...SUBSETS_LABS.instruction}>{config.instruction}</p>

        <div {...SUBSETS_LABS.maskGrid}>{maskButtons}</div>
      </section>

      <SubsetsPowerCard config={config} />
      {challengeCard}
    </div>
  );
}
