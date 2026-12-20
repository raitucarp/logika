"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { IntegersLabConfiguration } from "@/data/schema/integers-lab";
import { IntegerLedgerCard } from "./IntegerLedgerCard";
import { IntegerCalculateCard } from "./IntegerCalculateCard";
import { IntegerHall3DCard } from "./IntegerHall3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface IntegersLabsProps {
  readonly configuration?: IntegersLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "bilangan-bulat" topic: the ledger board of slips, the box calculator, and the auction hall in 3D. */
export function IntegersLabs({ configuration, challenge }: IntegersLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <IntegerLedgerCard configuration={configuration.ledger} />
      <IntegerHall3DCard configuration={configuration.hall} />
      <IntegerCalculateCard configuration={configuration.calculator} tex={configuration.tex} />
      {challengeCard}
    </div>
  );
}
