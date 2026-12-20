"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { FunctionBasicsLabConfiguration } from "@/data/schema/function-basics-lab";
import { FunctionBasicsBenchCard } from "./FunctionBasicsBenchCard";
import { FunctionBasicsProbeCard } from "./FunctionBasicsProbeCard";
import { FunctionBasicsMill3DCard } from "./FunctionBasicsMill3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface FunctionBasicsLabsProps {
  readonly configuration?: FunctionBasicsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "dasar-fungsi" topic: mapping bench, formula probe (with definition by cases), 3D kincir mill. */
export function FunctionBasicsLabs({ configuration, challenge }: FunctionBasicsLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <FunctionBasicsBenchCard configuration={configuration.bench} verdict={configuration.verdict} />
      <FunctionBasicsProbeCard configuration={configuration.probe} />
      <FunctionBasicsMill3DCard configuration={configuration.mill} verdict={configuration.verdict} />
      {challengeCard}
    </div>
  );
}
