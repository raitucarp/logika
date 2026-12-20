"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/topic-schema";
import type { RelationSetLabConfiguration } from "@/data/schema/relation-set-lab";
import { RelationSetGridCard } from "./RelationSetGridCard";
import { RelationSetRuleCard } from "./RelationSetRuleCard";
import { RelationSetWeaveCard } from "./RelationSetWeaveCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface RelationSetLabsProps {
  readonly configuration?: RelationSetLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function RelationSetLabs({ configuration, challenge }: RelationSetLabsProps) {
  if (!configuration) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <RelationSetGridCard configuration={configuration.grid} />
      <RelationSetRuleCard configuration={configuration.rule} />
      <RelationSetWeaveCard configuration={configuration.rug} />
      {challengeCard}
    </div>
  );
}
