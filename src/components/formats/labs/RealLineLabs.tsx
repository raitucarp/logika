"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { RealLineLabConfig } from "@/data/schema/real-line-lab";
import { RlnSquaresCard } from "./RlnSquaresCard";
import { RlnGapCard } from "./RlnGapCard";
import { RlnBench3DCard } from "./RlnBench3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "garis-real" topic: Tennenbaum's squares, the gap finder on the bamboo ruler, and the 3D tongkonan bench. */
export function RealLineLabs({ config, challenge }: { readonly config?: RealLineLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <RlnSquaresCard config={config.squares} />
      <RlnGapCard config={config.gap} />
      <RlnBench3DCard config={config.bench} />
      {challengeCard}
    </div>
  );
}
