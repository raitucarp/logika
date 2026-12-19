"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { FunctionKindsLabConfig } from "@/data/schema/function-kinds-lab";
import { FnkBenchCard } from "./FnkBenchCard";
import { FnkNaturalCard } from "./FnkNaturalCard";
import { FnkRowCard } from "./FnkRowCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "jenis-fungsi" topic: the classifier bench, the ℕ → ℕ window, and the 3D Saman row. */
export function FunctionKindsLabs({ config, challenge }: { readonly config?: FunctionKindsLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const sets = { domain: config.domainTex, codomain: config.codomainTex };
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <FnkBenchCard config={config.bench} dancers={config.dancers} mats={config.mats} verdictCopy={config.verdict} sets={sets} />
      <FnkNaturalCard config={config.natural} />
      <FnkRowCard config={config.row} dancers={config.dancers} mats={config.mats} verdictCopy={config.verdict} sets={sets} />
      {challengeCard}
    </div>
  );
}
