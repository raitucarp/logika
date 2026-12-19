"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { LabChallengeConfig, SubsetsLabConfig } from "@/data/topic-schema";
import { PowerSet3DLattice } from "./PowerSet3DLattice";
import { SubsetsPowerCard } from "./SubsetsPowerCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { lab } from "./lab.styles";

function maskLabel(m: number, syms: string[]) {
  const items = syms.slice(0, 3).filter((_, i) => m & (1 << i));
  return items.length === 0 ? "∅" : `{${items.join(", ")}}`;
}

const TAP_SHRINK = { scale: 0.93 };

export function SubsetsLabs({
  config,
  challenge,
}: {
  readonly config?: SubsetsLabConfig;
  readonly challenge?: LabChallengeConfig;
}) {
  const [activeMask, setActiveMask] = useState(3);
  if (!config) return null;

  const maskButtons = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => {
    const chooseMask = () => setActiveMask(m);
    return (
      <motion.button
        key={m}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={chooseMask}
        className={lab.toggle({ active: activeMask === m, shape: "tile" })}
      >
        {maskLabel(m, config.baseSymbols)}
      </motion.button>
    );
  });
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
        <div className={cn(lab.headerRow(), "gap-2")}>
          <div>
            <span className={lab.eyebrow({ caps: false })}>{config.latticeEyebrow}</span>
            <h2 className={lab.title()}>{config.latticeTitle}</h2>
          </div>
          <span className={lab.badge({ tone: "selection" })}>
            {config.selectionPrefix} {maskLabel(activeMask, config.baseSymbols)}
          </span>
        </div>

        <PowerSet3DLattice
          activeMask={activeMask}
          onSelectMask={setActiveMask}
          hint={config.latticeHint}
          inspectPrefix={config.latticeInspectPrefix}
        />

        <p className={text({ size: "sm", leading: "none" })}>{config.instruction}</p>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {maskButtons}
        </div>
      </section>

      <SubsetsPowerCard config={config} />
      {challengeCard}
    </div>
  );
}
