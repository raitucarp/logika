"use client";

import React from "react";
import type { ImportantSetsLabConfig, LabChallengeConfig } from "@/data/topic-schema";
import { NumberLayersCard } from "./NumberLayersCard";
import { BinaryLoomCard } from "./BinaryLoomCard";
import { LabChallengeCard } from "./LabChallengeCard";

export function ImportantSetsLabs({
  config,
  challenge,
}: {
  config?: ImportantSetsLabConfig;
  challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  return (
    <div className="space-y-10">
      <NumberLayersCard config={config} />
      <BinaryLoomCard config={config} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
