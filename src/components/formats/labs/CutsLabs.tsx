"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { CutsLabConfiguration } from "@/data/schema/cuts-lab";
import { CutCheckCard } from "./CutCheckCard";
import { CutBenchCard } from "./CutBenchCard";
import { CutGauge3DCard } from "./CutGauge3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface CutsLabsProps {
  readonly configuration?: CutsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "potongan-dedekind" topic: the three tests of a cut, the flood bench, and the gauge of Lake Limboto in 3D. */
export function CutsLabs({ configuration, challenge }: CutsLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <CutCheckCard configuration={configuration.check} />
      <CutBenchCard configuration={configuration.bench} />
      <CutGauge3DCard configuration={configuration.gauge} />
      {challengeCard}
    </div>
  );
}
