"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { PropertiesLabConfig } from "@/data/schema/properties-lab";
import { PropBadgeCheckerCard } from "./PropBadgeCheckerCard";
import { PropTargetCard } from "./PropTargetCard";
import { PropMarket3DCard } from "./PropMarket3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

export function PropertiesLabs({
  config,
  challenge,
}: {
  readonly config?: PropertiesLabConfig;
  readonly challenge?: LabChallengeConfig;
}) {
  if (!config) return null;
  const shared = { stalls: config.stalls, badges: config.badges, copy: config.graph };

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PropBadgeCheckerCard config={config.checker} {...shared} />
      <PropTargetCard config={config.target} {...shared} />
      <PropMarket3DCard config={config.market} {...shared} />
      {challengeCard}
    </div>
  );
}
