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
  config?: UnionsLabConfig;
  challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  return (
    <div className={lab.stack()}>
      <VennPlaygroundCard config={config} />
      <FamilyOpsCard config={config} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
