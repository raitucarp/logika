"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/topic-schema";
import type { PairsLabConfiguration } from "@/data/schema/pairs-lab";
import { PairOrderCard } from "./PairOrderCard";
import { ProductGridCard } from "./ProductGridCard";
import { TupleCubeCard } from "./TupleCubeCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface PairsLabsProps {
  readonly configuration?: PairsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function PairsLabs({ configuration, challenge }: PairsLabsProps) {
  if (!configuration) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PairOrderCard configuration={configuration.pair} />
      <ProductGridCard configuration={configuration.product} />
      <TupleCubeCard configuration={configuration.cube} />
      {challengeCard}
    </div>
  );
}
