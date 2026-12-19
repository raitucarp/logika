"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { EquinumerosityLabConfig } from "@/data/schema/equinumerosity-lab";
import { EquMatchCard } from "./EquMatchCard";
import { EquTraysCard } from "./EquTraysCard";
import { EquFeast3DCard } from "./EquFeast3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "sama-banyak" topic: the matching bench, the three trays of ≈, and the begibung in 3D. */
export function EquinumerosityLabs({ config, challenge }: { readonly config?: EquinumerosityLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <EquMatchCard config={config.match} />
      <EquTraysCard config={config.trays} />
      <EquFeast3DCard config={config.feast} />
      {challengeCard}
    </div>
  );
}
