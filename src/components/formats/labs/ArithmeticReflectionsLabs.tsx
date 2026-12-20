"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { ArithmeticReflectionsLabConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import { ArithmetizationUnwrapCard } from "./ArithmetizationUnwrapCard";
import { ArithmetizationTwinCard } from "./ArithmetizationTwinCard";
import { ArithmetizationRiver3DCard } from "./ArithmetizationRiver3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface ArithmeticReflectionsLabsProps {
  readonly configuration?: ArithmeticReflectionsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/**
 * Labs of the "renungan-aritmetisasi" topic: unwrapping a number down to the naturals (with a switch of pair
 * definition), the twin workbench of two rival constructions of ℤ with the odd zeros, and two raft houses on the Musi.
 */
export function ArithmeticReflectionsLabs({ configuration, challenge }: ArithmeticReflectionsLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <ArithmetizationUnwrapCard configuration={configuration.unwrap} tex={configuration.tex} />
      <ArithmetizationTwinCard configuration={configuration.twin} tex={configuration.tex} />
      <ArithmetizationRiver3DCard configuration={configuration.river} />
      {challengeCard}
    </div>
  );
}
