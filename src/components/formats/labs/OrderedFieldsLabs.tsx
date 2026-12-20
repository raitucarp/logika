"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { OrderedFieldsLabConfiguration } from "@/data/schema/ordered-fields-lab";
import { FieldBoardCard } from "./FieldBoardCard";
import { FieldProofCard } from "./FieldProofCard";
import { FieldBeach3DCard } from "./FieldBeach3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface OrderedFieldsLabsProps {
  readonly configuration?: OrderedFieldsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/**
 * Labs of the "gelanggang-dan-medan" topic (quest "Uji Laik Sandeq Mandar"): Indah's inspection board, Haruna's
 * proofs (three for ℤ and the √2 cut), and the beach of Majene in 3D with the checklist's thirteen flags.
 */
export function OrderedFieldsLabs({ configuration, challenge }: OrderedFieldsLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <FieldBoardCard configuration={configuration} />
      <FieldProofCard configuration={configuration.proof} />
      <FieldBeach3DCard configuration={configuration} />
      {challengeCard}
    </div>
  );
}
