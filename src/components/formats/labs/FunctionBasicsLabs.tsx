"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { FunctionBasicsLabConfig } from "@/data/schema/function-basics-lab";
import { FnbBenchCard } from "./FnbBenchCard";
import { FnbProbeCard } from "./FnbProbeCard";
import { FnbMill3DCard } from "./FnbMill3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "dasar-fungsi" topic: mapping bench, formula probe (with definition by cases), 3D kincir mill. */
export function FunctionBasicsLabs({ config, challenge }: { readonly config?: FunctionBasicsLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <FnbBenchCard config={config.bench} verdict={config.verdict} />
      <FnbProbeCard config={config.probe} />
      <FnbMill3DCard config={config.mill} verdict={config.verdict} />
      {challengeCard}
    </div>
  );
}
