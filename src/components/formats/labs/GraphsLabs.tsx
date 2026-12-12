"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { GraphsLabConfig } from "@/data/schema/graphs-lab";
import { GrfViewsCard } from "./GrfViewsCard";
import { GrfMissionCard } from "./GrfMissionCard";
import { GrfArchipelagoCard } from "./GrfArchipelagoCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

export function GraphsLabs({
  config,
  challenge,
}: {
  config?: GraphsLabConfig;
  challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  return (
    <div className={lab.stack()}>
      <GrfViewsCard config={config.views} harbors={config.harbors} draw={config.draw} />
      <GrfMissionCard config={config.missions} harbors={config.harbors} draw={config.draw} />
      <GrfArchipelagoCard config={config.archipelago} harbors={config.harbors} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
