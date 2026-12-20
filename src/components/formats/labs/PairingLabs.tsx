"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { PairingLabConfiguration } from "@/data/schema/pairing-lab";
import { PairingBenchCard } from "./PairingBenchCard";
import { PairingTesterCard } from "./PairingTesterCard";
import { PairingCabinet3DCard } from "./PairingCabinet3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface PairingLabsProps {
  readonly configuration?: PairingLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "fungsi-pemasangan" topic: the ledger bench (drawer ⇄ code), the code-rule tester, and the 3D drawer cabinet. */
export function PairingLabs({ configuration, challenge }: PairingLabsProps) {
  if (!configuration) return null;
  const { names } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PairingBenchCard configuration={configuration.bench} names={names} />
      <PairingTesterCard configuration={configuration.tester} names={names} />
      <PairingCabinet3DCard configuration={configuration.cabinet} names={names} />
      {challengeCard}
    </div>
  );
}
