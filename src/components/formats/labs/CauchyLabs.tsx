"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { CauchyLabConfig } from "@/data/schema/cauchy-lab";
import { CauWindowCard } from "./CauWindowCard";
import { CauSameCard } from "./CauSameCard";
import { CauSasando3DCard } from "./CauSasando3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "barisan-cauchy" topic: the ε-window bench, the same-note checker, and the 3D sasando tuned by halving. */
export function CauchyLabs({ config, challenge }: { readonly config?: CauchyLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <CauWindowCard config={config.window} mark={config.decimalMark} />
      <CauSameCard config={config.same} mark={config.decimalMark} />
      <CauSasando3DCard config={config.sasando} mark={config.decimalMark} />
      {challengeCard}
    </div>
  );
}
