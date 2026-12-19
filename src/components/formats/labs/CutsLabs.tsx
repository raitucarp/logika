"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { CutsLabConfig } from "@/data/schema/cuts-lab";
import { CutCheckCard } from "./CutCheckCard";
import { CutBenchCard } from "./CutBenchCard";
import { CutGauge3DCard } from "./CutGauge3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "potongan-dedekind" topic: the three tests of a cut, the flood bench, and the gauge of Lake Limboto in 3D. */
export function CutsLabs({ config, challenge }: { readonly config?: CutsLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <CutCheckCard config={config.check} />
      <CutBenchCard config={config.bench} />
      <CutGauge3DCard config={config.gauge} />
      {challengeCard}
    </div>
  );
}
