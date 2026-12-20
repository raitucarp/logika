"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { RealLineLabConfiguration } from "@/data/schema/real-line-lab";
import { RealLineSquaresCard } from "./RealLineSquaresCard";
import { RealLineGapCard } from "./RealLineGapCard";
import { RealLineBench3DCard } from "./RealLineBench3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface RealLineLabsProps {
  readonly configuration?: RealLineLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "garis-real" topic: Tennenbaum's squares, the gap finder on the bamboo ruler, and the 3D tongkonan bench. */
export function RealLineLabs({ configuration, challenge }: RealLineLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <RealLineSquaresCard configuration={configuration.squares} />
      <RealLineGapCard configuration={configuration.gap} />
      <RealLineBench3DCard configuration={configuration.bench} />
      {challengeCard}
    </div>
  );
}
