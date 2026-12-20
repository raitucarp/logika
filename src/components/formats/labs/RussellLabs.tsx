"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/topic-schema";
import type { RussellLabConfiguration } from "@/data/schema/russell-lab";
import { RussellCatalogCard } from "./RussellCatalogCard";
import { RussellMirrorCard } from "./RussellMirrorCard";
import { RussellHarborCard } from "./RussellHarborCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface RussellLabsProps {
  readonly configuration?: RussellLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function RussellLabs({ configuration, challenge }: RussellLabsProps) {
  if (!configuration) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <RussellCatalogCard configuration={configuration.catalog} />
      <RussellMirrorCard configuration={configuration.mirror} />
      <RussellHarborCard configuration={configuration.harbor} />
      {challengeCard}
    </div>
  );
}
