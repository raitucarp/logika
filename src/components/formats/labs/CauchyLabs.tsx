"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { CauchyLabConfiguration } from "@/data/schema/cauchy-lab";
import { CauchyWindowCard } from "./CauchyWindowCard";
import { CauchySameCard } from "./CauchySameCard";
import { CauchySasando3DCard } from "./CauchySasando3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface CauchyLabsProps {
  readonly configuration?: CauchyLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "barisan-cauchy" topic: the ε-window bench, the same-note checker, and the 3D sasando tuned by halving. */
export function CauchyLabs({ configuration, challenge }: CauchyLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <CauchyWindowCard configuration={configuration.window} mark={configuration.decimalMark} />
      <CauchySameCard configuration={configuration.same} mark={configuration.decimalMark} />
      <CauchySasando3DCard configuration={configuration.sasando} mark={configuration.decimalMark} />
      {challengeCard}
    </div>
  );
}
