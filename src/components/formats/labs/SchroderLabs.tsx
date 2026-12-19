"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { SchroderLabConfig } from "@/data/schema/schroder-lab";
import { SbnPlannerCard } from "./SbnPlannerCard";
import { SbnChainsCard } from "./SbnChainsCard";
import { SbnStrait3DCard } from "./SbnStrait3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "schroder-bernstein" topic: the two-way berth planner, the 3D strait, and the optional back-and-forth chains. */
export function SchroderLabs({ config, challenge }: { readonly config?: SchroderLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { names } = config;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <SbnPlannerCard config={config.planner} names={names} />
      <SbnStrait3DCard config={config.strait} names={names} />
      <SbnChainsCard config={config.chains} names={names} />
      {challengeCard}
    </div>
  );
}
