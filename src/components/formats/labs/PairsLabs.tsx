"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/topic-schema";
import type { PairsLabConfig } from "@/data/schema/pairs-lab";
import { PairOrderCard } from "./PairOrderCard";
import { ProductGridCard } from "./ProductGridCard";
import { TupleCubeCard } from "./TupleCubeCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

export function PairsLabs({
  config,
  challenge,
}: {
  readonly config?: PairsLabConfig;
  readonly challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PairOrderCard config={config.pair} />
      <ProductGridCard config={config.product} />
      <TupleCubeCard config={config.cube} />
      {challengeCard}
    </div>
  );
}
