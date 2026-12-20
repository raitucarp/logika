"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { EquivalenceLabConfiguration } from "@/data/schema/equivalence-lab";
import { EquivalenceCloserCard } from "./EquivalenceCloserCard";
import { EquivalenceRemainderCard } from "./EquivalenceRemainderCard";
import { EquivalenceVillage3DCard } from "./EquivalenceVillage3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface EquivalenceLabsProps {
  readonly configuration?: EquivalenceLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of "Kampung Sekerabat": close a kin relation, sort numbers by remainder, gather the 3D village. */
export function EquivalenceLabs({ configuration, challenge }: EquivalenceLabsProps) {
  if (!configuration) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <EquivalenceCloserCard
        configuration={configuration.closer}
        houses={configuration.houses}
        properties={configuration.properties}
        graph={configuration.graph}
        classCopy={configuration.classes}
      />
      <EquivalenceRemainderCard configuration={configuration.remainder} />
      <EquivalenceVillage3DCard
        configuration={configuration.village}
        houses={configuration.houses}
        classCopy={configuration.classes}
      />
      {challengeCard}
    </div>
  );
}
