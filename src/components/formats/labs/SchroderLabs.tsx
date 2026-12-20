"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { SchroderLabConfiguration } from "@/data/schema/schroder-lab";
import { SchroederBernsteinPlannerCard } from "./SchroederBernsteinPlannerCard";
import { SchroederBernsteinChainsCard } from "./SchroederBernsteinChainsCard";
import { SchroederBernsteinStrait3DCard } from "./SchroederBernsteinStrait3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface SchroderLabsProps {
  readonly configuration?: SchroderLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "schroder-bernstein" topic: the two-way berth planner, the 3D strait, and the optional back-and-forth chains. */
export function SchroderLabs({ configuration, challenge }: SchroderLabsProps) {
  if (!configuration) return null;
  const { names } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <SchroederBernsteinPlannerCard configuration={configuration.planner} names={names} />
      <SchroederBernsteinStrait3DCard configuration={configuration.strait} names={names} />
      <SchroederBernsteinChainsCard configuration={configuration.chains} names={names} />
      {challengeCard}
    </div>
  );
}
