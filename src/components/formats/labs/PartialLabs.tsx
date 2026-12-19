"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { PartialLabConfig } from "@/data/schema/partial-lab";
import { PtlBookCard } from "./PtlBookCard";
import { PtlReverseCard } from "./PtlReverseCard";
import { PtlBeaconCard } from "./PtlBeaconCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "fungsi-parsial" topic: the keeper's code book, 1/x and the book read backwards, the 3D lighthouse. */
export function PartialLabs({ config, challenge }: { readonly config?: PartialLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { signals, replies, names } = config;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PtlBookCard config={config.book} signals={signals} replies={replies} names={names} copy={config.table} />
      <PtlReverseCard config={config.reverse} signals={signals} replies={replies} names={names} />
      <PtlBeaconCard config={config.beacon} signals={signals} replies={replies} names={names} />
      {challengeCard}
    </div>
  );
}
