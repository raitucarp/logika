"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/topic-schema";
import type { RelationSetLabConfig } from "@/data/schema/relation-set-lab";
import { RelSetGridCard } from "./RelSetGridCard";
import { RelSetRuleCard } from "./RelSetRuleCard";
import { RelSetMatCard } from "./RelSetMatCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

export function RelationSetLabs({
  config,
  challenge,
}: {
  config?: RelationSetLabConfig;
  challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  return (
    <div className={lab.stack()}>
      <RelSetGridCard config={config.grid} />
      <RelSetRuleCard config={config.rule} />
      <RelSetMatCard config={config.mat} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
