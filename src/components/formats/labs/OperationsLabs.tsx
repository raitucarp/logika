"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { OperationsLabConfig } from "@/data/schema/operations-lab";
import { OpsBenchCard } from "./OpsBenchCard";
import { OpsClosureCard } from "./OpsClosureCard";
import { OpsLoom3DCard } from "./OpsLoom3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "operasi-relasi" topic: operations bench, transitive-closure stepper, 3D workshop loom. */
export function OperationsLabs({ config, challenge }: { readonly config?: OperationsLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <OpsBenchCard config={config.bench} members={config.members} names={config.names} copy={config.graph} />
      <OpsClosureCard config={config.closure} members={config.members} names={config.names} copy={config.graph} />
      <OpsLoom3DCard config={config.loom} members={config.members} names={config.names} />
      {challengeCard}
    </div>
  );
}
