"use client";

import React, { useMemo } from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { RationalsLabConfig } from "@/data/schema/rationals-lab";
import { RatLatticeCard } from "./RatLatticeCard";
import { RatBlendCard } from "./RatBlendCard";
import { RatBench3DCard } from "./RatBench3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { ratWriters } from "./rat-text";
import { lab } from "./lab.styles";

/** Labs of the "bilangan-rasional" topic: the pegboard of pairs, Nek Saniah's blend book, and the tea bench in 3D. */
export function RationalsLabs({ config, challenge }: { readonly config?: RationalsLabConfig; readonly challenge?: LabChallengeConfig }) {
  const notation = config?.notation;
  const w = useMemo(() => (notation ? ratWriters(notation) : null), [notation]);
  if (!config || !w) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <RatLatticeCard config={config.lattice} w={w} />
      <RatBlendCard config={config.blend} w={w} />
      <RatBench3DCard config={config.bench} w={w} />
      {challengeCard}
    </div>
  );
}
