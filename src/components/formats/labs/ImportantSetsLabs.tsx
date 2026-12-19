"use client";

import React from "react";
import type { ImportantSetsLabConfig, LabChallengeConfig } from "@/data/topic-schema";
import { NumberLayersCard } from "./NumberLayersCard";
import { BinaryLoomCard } from "./BinaryLoomCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

export function ImportantSetsLabs({
  config,
  challenge,
}: {
  readonly config?: ImportantSetsLabConfig;
  readonly challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <NumberLayersCard config={config} />
      <BinaryLoomCard config={config} />
      {challengeCard}
    </div>
  );
}
