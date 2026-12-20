"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { DiagonalLabConfiguration } from "@/data/schema/diagonal-lab";
import { DiagonalBenchCard } from "./DiagonalBenchCard";
import { DiagonalSetsCard } from "./DiagonalSetsCard";
import { DiagonalKolintangCard } from "./DiagonalKolintangCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface DiagonalLabsProps {
  readonly configuration?: DiagonalLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "himpunan-tak-terbilang" topic: Rio's songbook bench, the diagonal for sets and functions, and the 3D kolintang. */
export function DiagonalLabs({ configuration, challenge }: DiagonalLabsProps) {
  if (!configuration) return null;
  const { names, presets } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <DiagonalBenchCard configuration={configuration.bench} names={names} presets={presets} />
      <DiagonalSetsCard configuration={configuration.sets} names={names} />
      <DiagonalKolintangCard configuration={configuration.kolintang} names={names} presets={presets} />
      {challengeCard}
    </div>
  );
}
