"use client";

import React from "react";
import type { ImportantSetsLabConfiguration, LabChallengeConfiguration } from "@/data/topic-schema";
import { NumberLayersCard } from "./NumberLayersCard";
import { BinaryLoomCard } from "./BinaryLoomCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface ImportantSetsLabsProps {
  readonly configuration?: ImportantSetsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function ImportantSetsLabs({ configuration, challenge }: ImportantSetsLabsProps) {
  if (!configuration) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <NumberLayersCard configuration={configuration} />
      <BinaryLoomCard configuration={configuration} />
      {challengeCard}
    </div>
  );
}
