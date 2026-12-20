"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { EnumerationLabConfiguration } from "@/data/schema/enumeration-lab";
import { EnumerationBenchCard } from "./EnumerationBenchCard";
import { EnumerationDeduplicateCard } from "./EnumerationDeduplicateCard";
import { EnumerationBetangCard } from "./EnumerationBetangCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface EnumerationLabsProps {
  readonly configuration?: EnumerationLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "himpunan-terbilang" topic: the calling-order bench, removing repetitions, the 3D longhouse roll call. */
export function EnumerationLabs({ configuration, challenge }: EnumerationLabsProps) {
  if (!configuration) return null;
  const { names, rules, targets, answers, bench } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <EnumerationBenchCard configuration={bench} rules={rules} targets={targets} answers={answers} names={names} />
      <EnumerationDeduplicateCard configuration={configuration.deduplicate} names={names} />
      <EnumerationBetangCard
        configuration={configuration.betang}
        rules={rules}
        answers={answers}
        doorMin={bench.doorMin}
        doorMax={bench.doorMax}
      />
      {challengeCard}
    </div>
  );
}
