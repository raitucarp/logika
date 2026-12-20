"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { FunctionGraphsLabConfiguration } from "@/data/schema/function-graphs-lab";
import { FunctionGraphClothCard } from "./FunctionGraphClothCard";
import { FunctionGraphBenchCard } from "./FunctionGraphBenchCard";
import { FunctionGraphFrame3DCard } from "./FunctionGraphFrame3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface FunctionGraphsLabsProps {
  readonly configuration?: FunctionGraphsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "fungsi-sebagai-relasi" topic: the cloth of wax dots, the restriction & image bench, the 3D batik frame. */
export function FunctionGraphsLabs({ configuration, challenge }: FunctionGraphsLabsProps) {
  if (!configuration) return null;
  const { domain, codomain, names, grid } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <FunctionGraphClothCard
        configuration={configuration.cloth}
        domain={domain}
        codomain={codomain}
        names={names}
        copy={grid}
      />
      <FunctionGraphBenchCard
        configuration={configuration.bench}
        domain={domain}
        codomain={codomain}
        names={names}
        copy={grid}
      />
      <FunctionGraphFrame3DCard configuration={configuration.frame} domain={domain} codomain={codomain} />
      {challengeCard}
    </div>
  );
}
