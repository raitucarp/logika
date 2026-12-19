"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { ZigzagLabConfig } from "@/data/schema/zigzag-lab";
import { ZigBenchCard } from "./ZigBenchCard";
import { ZigLookupCard } from "./ZigLookupCard";
import { ZigTriplesCard } from "./ZigTriplesCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "zig-zag-cantor" topic: the raking bench, Nurul's tally book, and the 3D field of triples. */
export function ZigzagLabs({ config, challenge }: { readonly config?: ZigzagLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <ZigBenchCard config={config.bench} />
      <ZigLookupCard config={config.lookup} />
      <ZigTriplesCard config={config.triples} />
      {challengeCard}
    </div>
  );
}
