"use client";

import React from "react";
import type { LabChallengeConfiguration, UnionsLabConfiguration } from "@/data/topic-schema";
import { VennPlaygroundCard } from "./VennPlaygroundCard";
import { FamilyOperationsCard } from "./FamilyOperationsCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface UnionsIntersectionsLabsProps {
  readonly configuration?: UnionsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function UnionsIntersectionsLabs({ configuration, challenge }: UnionsIntersectionsLabsProps) {
  if (!configuration) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <VennPlaygroundCard configuration={configuration} />
      <FamilyOperationsCard configuration={configuration} />
      {challengeCard}
    </div>
  );
}
