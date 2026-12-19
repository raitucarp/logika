"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { IntegersLabConfig } from "@/data/schema/integers-lab";
import { IntLedgerCard } from "./IntLedgerCard";
import { IntCalcCard } from "./IntCalcCard";
import { IntHall3DCard } from "./IntHall3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "bilangan-bulat" topic: the ledger board of slips, the box calculator, and the auction hall in 3D. */
export function IntegersLabs({ config, challenge }: { readonly config?: IntegersLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <IntLedgerCard config={config.ledger} />
      <IntHall3DCard config={config.hall} />
      <IntCalcCard config={config.calc} tex={config.tex} />
      {challengeCard}
    </div>
  );
}
