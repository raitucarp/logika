"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { ReductionLabConfig } from "@/data/schema/reduction-lab";
import { RedConverterCard } from "./RedConverterCard";
import { RedBenchCard } from "./RedBenchCard";
import { RedBank3DCard } from "./RedBank3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "reduksi" topic: Iman's firing sheet (set ⇄ pattern), Wak Dolah's direction bench, and the 3D Kapuas bank. */
export function ReductionLabs({ config, challenge }: { readonly config?: ReductionLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { names } = config;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <RedConverterCard config={config.converter} names={names} />
      <RedBenchCard config={config.bench} />
      <RedBank3DCard config={config.bank} names={names} />
      {challengeCard}
    </div>
  );
}
