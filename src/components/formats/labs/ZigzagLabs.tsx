"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { ZigzagLabConfiguration } from "@/data/schema/zigzag-lab";
import { ZigBenchCard } from "./ZigBenchCard";
import { ZigLookupCard } from "./ZigLookupCard";
import { ZigTriplesCard } from "./ZigTriplesCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface ZigzagLabsProps {
  readonly configuration?: ZigzagLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "zig-zag-cantor" topic: the raking bench, Nurul's tally book, and the 3D field of triples. */
export function ZigzagLabs({ configuration, challenge }: ZigzagLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <ZigBenchCard configuration={configuration.bench} />
      <ZigLookupCard configuration={configuration.lookup} />
      <ZigTriplesCard configuration={configuration.triples} />
      {challengeCard}
    </div>
  );
}
