"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { FunctionGraphsLabConfig } from "@/data/schema/function-graphs-lab";
import { FngClothCard } from "./FngClothCard";
import { FngBenchCard } from "./FngBenchCard";
import { FngFrame3DCard } from "./FngFrame3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "fungsi-sebagai-relasi" topic: the cloth of wax dots, the restriction & image bench, the 3D batik frame. */
export function FunctionGraphsLabs({ config, challenge }: { config?: FunctionGraphsLabConfig; challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { domain, codomain, names, grid } = config;
  return (
    <div className={lab.stack()}>
      <FngClothCard config={config.cloth} domain={domain} codomain={codomain} names={names} copy={grid} />
      <FngBenchCard config={config.bench} domain={domain} codomain={codomain} names={names} copy={grid} />
      <FngFrame3DCard config={config.frame} domain={domain} codomain={codomain} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
