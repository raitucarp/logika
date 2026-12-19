"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { PairingLabConfig } from "@/data/schema/pairing-lab";
import { PaiBenchCard } from "./PaiBenchCard";
import { PaiTesterCard } from "./PaiTesterCard";
import { PaiCabinet3DCard } from "./PaiCabinet3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "fungsi-pemasangan" topic: the ledger bench (drawer ⇄ code), the code-rule tester, and the 3D drawer cabinet. */
export function PairingLabs({ config, challenge }: { readonly config?: PairingLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { names } = config;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PaiBenchCard config={config.bench} names={names} />
      <PaiTesterCard config={config.tester} names={names} />
      <PaiCabinet3DCard config={config.cabinet} names={names} />
      {challengeCard}
    </div>
  );
}
