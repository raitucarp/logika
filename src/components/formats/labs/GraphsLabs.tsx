"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { GraphsLabConfiguration } from "@/data/schema/graphs-lab";
import { GraphViewsCard } from "./GraphViewsCard";
import { GraphMissionCard } from "./GraphMissionCard";
import { GraphArchipelagoCard } from "./GraphArchipelagoCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface GraphsLabsProps {
  readonly configuration?: GraphsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function GraphsLabs({ configuration, challenge }: GraphsLabsProps) {
  if (!configuration) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <GraphViewsCard configuration={configuration.views} harbors={configuration.harbors} draw={configuration.draw} />
      <GraphMissionCard
        configuration={configuration.missions}
        harbors={configuration.harbors}
        draw={configuration.draw}
      />
      <GraphArchipelagoCard configuration={configuration.archipelago} harbors={configuration.harbors} />
      {challengeCard}
    </div>
  );
}
