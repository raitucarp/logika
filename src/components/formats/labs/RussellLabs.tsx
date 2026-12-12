"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/topic-schema";
import type { RussellLabConfig } from "@/data/schema/russell-lab";
import { RussellCatalogCard } from "./RussellCatalogCard";
import { RussellMirrorCard } from "./RussellMirrorCard";
import { RussellHarborCard } from "./RussellHarborCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

export function RussellLabs({
  config,
  challenge,
}: {
  config?: RussellLabConfig;
  challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  return (
    <div className={lab.stack()}>
      <RussellCatalogCard config={config.catalog} />
      <RussellMirrorCard config={config.mirror} />
      <RussellHarborCard config={config.harbor} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
