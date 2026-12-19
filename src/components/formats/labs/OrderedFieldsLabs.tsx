"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";
import { FldBoardCard } from "./FldBoardCard";
import { FldProofCard } from "./FldProofCard";
import { FldBeach3DCard } from "./FldBeach3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/**
 * Labs of the "gelanggang-dan-medan" topic (quest "Uji Laik Sandeq Mandar"): Indah's inspection board, Haruna's
 * proofs (three for ℤ and the √2 cut), and the beach of Majene in 3D with the checklist's thirteen flags.
 */
export function OrderedFieldsLabs({ config, challenge }: { readonly config?: OrderedFieldsLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <FldBoardCard config={config} />
      <FldProofCard config={config.proof} />
      <FldBeach3DCard config={config} />
      {challengeCard}
    </div>
  );
}
