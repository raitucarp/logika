"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { PropertiesLabConfiguration } from "@/data/schema/properties-lab";
import { PropBadgeCheckerCard } from "./PropBadgeCheckerCard";
import { PropTargetCard } from "./PropTargetCard";
import { PropMarket3DCard } from "./PropMarket3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface PropertiesLabsProps {
  readonly configuration?: PropertiesLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function PropertiesLabs({ configuration, challenge }: PropertiesLabsProps) {
  if (!configuration) return null;
  const shared = { stalls: configuration.stalls, badges: configuration.badges, copy: configuration.graph };

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PropBadgeCheckerCard configuration={configuration.checker} {...shared} />
      <PropTargetCard configuration={configuration.target} {...shared} />
      <PropMarket3DCard configuration={configuration.market} {...shared} />
      {challengeCard}
    </div>
  );
}
