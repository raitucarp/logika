"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { EquivalenceLabConfig } from "@/data/schema/equivalence-lab";
import { EqvCloserCard } from "./EqvCloserCard";
import { EqvRemainderCard } from "./EqvRemainderCard";
import { EqvVillage3DCard } from "./EqvVillage3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of "Kampung Sekerabat": close a kin relation, sort numbers by remainder, gather the 3D village. */
export function EquivalenceLabs({
  config,
  challenge,
}: {
  readonly config?: EquivalenceLabConfig;
  readonly challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <EqvCloserCard
        config={config.closer}
        houses={config.houses}
        properties={config.properties}
        graph={config.graph}
        classCopy={config.classes}
      />
      <EqvRemainderCard config={config.remainder} />
      <EqvVillage3DCard config={config.village} houses={config.houses} classCopy={config.classes} />
      {challengeCard}
    </div>
  );
}
