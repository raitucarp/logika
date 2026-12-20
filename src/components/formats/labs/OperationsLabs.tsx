"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { OperationsLabConfiguration } from "@/data/schema/operations-lab";
import { OperationsBenchCard } from "./OperationsBenchCard";
import { OperationsClosureCard } from "./OperationsClosureCard";
import { OperationsLoom3DCard } from "./OperationsLoom3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface OperationsLabsProps {
  readonly configuration?: OperationsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "operasi-relasi" topic: operations bench, transitive-closure stepper, 3D workshop loom. */
export function OperationsLabs({ configuration, challenge }: OperationsLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <OperationsBenchCard
        configuration={configuration.bench}
        members={configuration.members}
        names={configuration.names}
        copy={configuration.graph}
      />
      <OperationsClosureCard
        configuration={configuration.closure}
        members={configuration.members}
        names={configuration.names}
        copy={configuration.graph}
      />
      <OperationsLoom3DCard
        configuration={configuration.loom}
        members={configuration.members}
        names={configuration.names}
      />
      {challengeCard}
    </div>
  );
}
