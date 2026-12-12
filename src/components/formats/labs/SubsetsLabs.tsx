"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { LabChallengeConfig, SubsetsLabConfig } from "@/data/topic-schema";
import { PowerSet3DLattice } from "./PowerSet3DLattice";
import { SubsetsPowerCard } from "./SubsetsPowerCard";
import { LabChallengeCard } from "./LabChallengeCard";

function maskLabel(m: number, syms: string[]) {
  const items = syms.slice(0, 3).filter((_, i) => m & (1 << i));
  return items.length === 0 ? "∅" : `{${items.join(", ")}}`;
}

export function SubsetsLabs({
  config,
  challenge,
}: {
  config?: SubsetsLabConfig;
  challenge?: LabChallengeConfig;
}) {
  const [activeMask, setActiveMask] = useState(3);
  if (!config) return null;

  return (
    <div className="space-y-10">
      <section className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold tracking-wider" style={{ color: "var(--accent-primary)" }}>
              {config.latticeEyebrow}
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">{config.latticeTitle}</h2>
          </div>
          <span className="rounded-full px-3.5 py-1 text-xs font-mono-code font-bold" style={{ backgroundColor: "var(--bg-elevated)" }}>
            {config.selectionPrefix} {maskLabel(activeMask, config.baseSymbols)}
          </span>
        </div>

        <PowerSet3DLattice activeMask={activeMask} onSelectMask={setActiveMask} />

        <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>{config.instruction}</p>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((m) => (
            <motion.button
              key={m}
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => setActiveMask(m)}
              className="rounded-xl py-2.5 text-xs font-mono-code font-bold cursor-pointer transition-all"
              style={{
                backgroundColor: activeMask === m ? "var(--accent-primary)" : "var(--bg-elevated)",
                color: activeMask === m ? "#fff" : "var(--ink-primary)",
              }}
            >
              {maskLabel(m, config.baseSymbols)}
            </motion.button>
          ))}
        </div>
      </section>

      <SubsetsPowerCard config={config} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
