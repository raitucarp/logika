"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { ChainsLabConfiguration } from "@/data/schema/chains-lab";
import { ChainChainCard } from "./ChainChainCard";
import { ChainPropertyCard } from "./ChainPropertyCard";
import { ChainLine3DCard } from "./ChainLine3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface ChainLabsProps {
  readonly configuration?: ChainsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "komposisi-fungsi" topic: the chain A → B → C, the bench of carried properties, the 3D sago line. */
export function ChainLabs({ configuration, challenge }: ChainLabsProps) {
  if (!configuration) return null;
  const { members, names, draw } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <ChainChainCard configuration={configuration.chain} members={members} names={names} draw={draw} />
      <ChainPropertyCard configuration={configuration.property} members={members} names={names} draw={draw} />
      <ChainLine3DCard configuration={configuration.line} />
      {challengeCard}
    </div>
  );
}
