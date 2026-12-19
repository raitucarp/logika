"use client";

import React from "react";
import type { LabChallengeConfig, UnionsLabConfig } from "@/data/topic-schema";
import { VennPlaygroundCard } from "./VennPlaygroundCard";
import { FamilyOpsCard } from "./FamilyOpsCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

export function UnionsIntersectionsLabs({
  config,
  challenge,
}: {
  readonly config?: UnionsLabConfig;
  readonly challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <VennPlaygroundCard config={config} />
      <FamilyOpsCard config={config} />
      {challengeCard}
    </div>
  );
}
