"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { PairingAltLabConfig } from "@/data/schema/pairing-alt-lab";
import { PalBenchCard } from "./PalBenchCard";
import { PalSplitCard } from "./PalSplitCard";
import { PalJalur3DCard } from "./PalJalur3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "pemasangan-alternatif" topic: seating the jalur clan by clan, splitting seats in two, and the 3D jalur with h and j. */
export function PairingAltLabs({ config, challenge }: { readonly config?: PairingAltLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { names } = config;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PalBenchCard config={config.bench} names={names} />
      <PalSplitCard config={config.split} names={names} />
      <PalJalur3DCard config={config.jalur} names={names} />
      {challengeCard}
    </div>
  );
}
