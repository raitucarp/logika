"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { ArithReflectionsLabConfig } from "@/data/schema/arith-reflections-lab";
import { ArfUnwrapCard } from "./ArfUnwrapCard";
import { ArfTwinCard } from "./ArfTwinCard";
import { ArfRiver3DCard } from "./ArfRiver3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/**
 * Labs of the "renungan-aritmetisasi" topic: unwrapping a number down to the naturals (with a switch of pair
 * definition), the twin workbench of two rival constructions of ℤ with the odd zeros, and two raft houses on the Musi.
 */
export function ArithReflectionsLabs({ config, challenge }: { readonly config?: ArithReflectionsLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <ArfUnwrapCard config={config.unwrap} tex={config.tex} />
      <ArfTwinCard config={config.twin} tex={config.tex} />
      <ArfRiver3DCard config={config.river} />
      {challengeCard}
    </div>
  );
}
