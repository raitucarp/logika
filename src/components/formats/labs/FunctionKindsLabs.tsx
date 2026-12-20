"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { FunctionKindsLabConfiguration } from "@/data/schema/function-kinds-lab";
import { FunctionKindBenchCard } from "./FunctionKindBenchCard";
import { FunctionKindNaturalCard } from "./FunctionKindNaturalCard";
import { FunctionKindRowCard } from "./FunctionKindRowCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface FunctionKindsLabsProps {
  readonly configuration?: FunctionKindsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "jenis-fungsi" topic: the classifier bench, the ℕ → ℕ window, and the 3D Saman row. */
export function FunctionKindsLabs({ configuration, challenge }: FunctionKindsLabsProps) {
  if (!configuration) return null;
  const sets = { domain: configuration.domainTex, codomain: configuration.codomainTex };
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <FunctionKindBenchCard
        configuration={configuration.bench}
        dancers={configuration.dancers}
        rugs={configuration.rugs}
        verdictCopy={configuration.verdict}
        sets={sets}
      />
      <FunctionKindNaturalCard configuration={configuration.natural} />
      <FunctionKindRowCard
        configuration={configuration.row}
        dancers={configuration.dancers}
        rugs={configuration.rugs}
        verdictCopy={configuration.verdict}
        sets={sets}
      />
      {challengeCard}
    </div>
  );
}
