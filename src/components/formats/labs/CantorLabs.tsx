"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { CantorLabConfig } from "@/data/schema/cantor-lab";
import { CntTableCard } from "./CntTableCard";
import { CntBenchCard } from "./CntBenchCard";
import { CntLane3DCard } from "./CntLane3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "teorema-cantor" topic: Mpok Romlah's sheet of guest lists, Babe Sanip's bench, and the 3D kampung lane. */
export function CantorLabs({ config, challenge }: { config?: CantorLabConfig; challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { names } = config;
  return (
    <div className={lab.stack()}>
      <CntTableCard config={config.table} names={names} />
      <CntBenchCard config={config.bench} names={names} />
      <CntLane3DCard config={config.lane} names={names} />
      {challenge && <LabChallengeCard {...challenge} />}
    </div>
  );
}
