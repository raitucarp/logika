"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { DiagonalLabConfig } from "@/data/schema/diagonal-lab";
import { DgnBenchCard } from "./DgnBenchCard";
import { DgnSetsCard } from "./DgnSetsCard";
import { DgnKolintangCard } from "./DgnKolintangCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "himpunan-tak-terbilang" topic: Rio's songbook bench, the diagonal for sets and functions, and the 3D kolintang. */
export function DiagonalLabs({ config, challenge }: { readonly config?: DiagonalLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { names, presets } = config;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <DgnBenchCard config={config.bench} names={names} presets={presets} />
      <DgnSetsCard config={config.sets} names={names} />
      <DgnKolintangCard config={config.kolintang} names={names} presets={presets} />
      {challengeCard}
    </div>
  );
}
