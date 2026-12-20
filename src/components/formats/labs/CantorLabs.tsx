"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { CantorLabConfiguration } from "@/data/schema/cantor-lab";
import { CountTableCard } from "./CountTableCard";
import { CountBenchCard } from "./CountBenchCard";
import { CountLane3DCard } from "./CountLane3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface CantorLabsProps {
  readonly configuration?: CantorLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "teorema-cantor" topic: Mpok Romlah's sheet of guest lists, Babe Sanip's bench, and the 3D kampung lane. */
export function CantorLabs({ configuration, challenge }: CantorLabsProps) {
  if (!configuration) return null;
  const { names } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <CountTableCard configuration={configuration.table} names={names} />
      <CountBenchCard configuration={configuration.bench} names={names} />
      <CountLane3DCard configuration={configuration.lane} names={names} />
      {challengeCard}
    </div>
  );
}
