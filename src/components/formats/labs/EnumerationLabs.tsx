"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { EnumerationLabConfig } from "@/data/schema/enumeration-lab";
import { EnmBenchCard } from "./EnmBenchCard";
import { EnmDedupCard } from "./EnmDedupCard";
import { EnmBetangCard } from "./EnmBetangCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "himpunan-terbilang" topic: the calling-order bench, removing repetitions, the 3D longhouse roll call. */
export function EnumerationLabs({ config, challenge }: { readonly config?: EnumerationLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { names, rules, targets, answers, bench } = config;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <EnmBenchCard config={bench} rules={rules} targets={targets} answers={answers} names={names} />
      <EnmDedupCard config={config.dedup} names={names} />
      <EnmBetangCard config={config.betang} rules={rules} answers={answers} dMin={bench.doorMin} dMax={bench.doorMax} />
      {challengeCard}
    </div>
  );
}
