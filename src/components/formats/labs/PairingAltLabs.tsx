"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { PairingAltLabConfiguration } from "@/data/schema/pairing-alt-lab";
import { PairingAlternativeBenchCard } from "./PairingAlternativeBenchCard";
import { PairingAlternativeSplitCard } from "./PairingAlternativeSplitCard";
import { PairingAlternativeJalur3DCard } from "./PairingAlternativeJalur3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface PairingAltLabsProps {
  readonly configuration?: PairingAltLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "pemasangan-alternatif" topic: seating the jalur clan by clan, splitting seats in two, and the 3D jalur with h and j. */
export function PairingAltLabs({ configuration, challenge }: PairingAltLabsProps) {
  if (!configuration) return null;
  const { names } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PairingAlternativeBenchCard configuration={configuration.bench} names={names} />
      <PairingAlternativeSplitCard configuration={configuration.split} names={names} />
      <PairingAlternativeJalur3DCard configuration={configuration.jalur} names={names} />
      {challengeCard}
    </div>
  );
}
