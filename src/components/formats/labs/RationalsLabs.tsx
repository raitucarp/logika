"use client";

import React, { useMemo } from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { RationalsLabConfiguration } from "@/data/schema/rationals-lab";
import { RationalLatticeCard } from "./RationalLatticeCard";
import { RationalBlendCard } from "./RationalBlendCard";
import { RationalBench3DCard } from "./RationalBench3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { rationalWriters } from "./rational-text";
import { lab } from "./lab.styles";

interface RationalsLabsProps {
  readonly configuration?: RationalsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "bilangan-rasional" topic: the pegboard of pairs, Nek Saniah's blend book, and the tea bench in 3D. */
export function RationalsLabs({ configuration, challenge }: RationalsLabsProps) {
  const notation = configuration?.notation;
  const writers = useMemo(() => (notation ? rationalWriters(notation) : null), [notation]);
  if (!configuration || !writers) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <RationalLatticeCard configuration={configuration.lattice} writers={writers} />
      <RationalBlendCard configuration={configuration.blend} writers={writers} />
      <RationalBench3DCard configuration={configuration.bench} writers={writers} />
      {challengeCard}
    </div>
  );
}
