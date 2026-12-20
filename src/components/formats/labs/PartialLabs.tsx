"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { PartialLabConfiguration } from "@/data/schema/partial-lab";
import { PartialFunctionBookCard } from "./PartialFunctionBookCard";
import { PartialFunctionReverseCard } from "./PartialFunctionReverseCard";
import { PartialFunctionBeaconCard } from "./PartialFunctionBeaconCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface PartialLabsProps {
  readonly configuration?: PartialLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "fungsi-parsial" topic: the keeper's code book, 1/x and the book read backwards, the 3D lighthouse. */
export function PartialLabs({ configuration, challenge }: PartialLabsProps) {
  if (!configuration) return null;
  const { signals, replies, names } = configuration;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <PartialFunctionBookCard
        configuration={configuration.book}
        signals={signals}
        replies={replies}
        names={names}
        copy={configuration.table}
      />
      <PartialFunctionReverseCard
        configuration={configuration.reverse}
        signals={signals}
        replies={replies}
        names={names}
      />
      <PartialFunctionBeaconCard
        configuration={configuration.beacon}
        signals={signals}
        replies={replies}
        names={names}
      />
      {challengeCard}
    </div>
  );
}
