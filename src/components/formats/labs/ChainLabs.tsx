"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { ChainsLabConfig } from "@/data/schema/chains-lab";
import { ChnChainCard } from "./ChnChainCard";
import { ChnPropertyCard } from "./ChnPropertyCard";
import { ChnLine3DCard } from "./ChnLine3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "komposisi-fungsi" topic: the chain A → B → C, the bench of carried properties, the 3D sago line. */
export function ChainLabs({ config, challenge }: { readonly config?: ChainsLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { members, names, draw } = config;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <ChnChainCard config={config.chain} members={members} names={names} draw={draw} />
      <ChnPropertyCard config={config.property} members={members} names={names} draw={draw} />
      <ChnLine3DCard config={config.line} />
      {challengeCard}
    </div>
  );
}
