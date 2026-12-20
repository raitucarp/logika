"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { EquinumerosityLabConfiguration } from "@/data/schema/equinumerosity-lab";
import { EquinumerosityMatchCard } from "./EquinumerosityMatchCard";
import { EquinumerosityTraysCard } from "./EquinumerosityTraysCard";
import { EquinumerosityFeast3DCard } from "./EquinumerosityFeast3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface EquinumerosityLabsProps {
  readonly configuration?: EquinumerosityLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "sama-banyak" topic: the matching bench, the three trays of ≈, and the begibung in 3D. */
export function EquinumerosityLabs({ configuration, challenge }: EquinumerosityLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <EquinumerosityMatchCard configuration={configuration.match} />
      <EquinumerosityTraysCard configuration={configuration.trays} />
      <EquinumerosityFeast3DCard configuration={configuration.feast} />
      {challengeCard}
    </div>
  );
}
