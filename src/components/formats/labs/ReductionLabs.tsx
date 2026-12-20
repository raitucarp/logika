"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { ReductionLabConfiguration } from "@/data/schema/reduction-lab";
import { RedConverterCard } from "./RedConverterCard";
import { RedBenchCard } from "./RedBenchCard";
import { RedBank3DCard } from "./RedBank3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface ReductionLabsProps {
  readonly configuration?: ReductionLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "reduksi" topic: Iman's firing sheet (set ⇄ pattern), Wak Dolah's direction bench, and the 3D Kapuas bank. */
export function ReductionLabs({ configuration, challenge }: ReductionLabsProps) {
  if (!configuration) return null;
  const { names } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <RedConverterCard configuration={configuration.converter} names={names} />
      <RedBenchCard configuration={configuration.bench} />
      <RedBank3DCard configuration={configuration.bank} names={names} />
      {challengeCard}
    </div>
  );
}
