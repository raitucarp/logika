"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { InversesLabConfiguration } from "@/data/schema/inverses-lab";
import { InverseBenchCard } from "./InverseBenchCard";
import { InverseProofCard } from "./InverseProofCard";
import { InverseScribe3DCard } from "./InverseScribe3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface InversesLabsProps {
  readonly configuration?: InversesLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "invers-fungsi" topic: the two-way dictionary bench, left meets right, and the 3D writing table. */
export function InversesLabs({ configuration, challenge }: InversesLabsProps) {
  if (!configuration) return null;
  const { signs, spellings, checks } = configuration;
  const sets = { domain: configuration.domainTex, codomain: configuration.codomainTex };
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <InverseBenchCard
        configuration={configuration.bench}
        checks={checks}
        signs={signs}
        spellings={spellings}
        sets={sets}
      />
      <InverseProofCard configuration={configuration.proof} signs={signs} spellings={spellings} />
      <InverseScribe3DCard configuration={configuration.strip} checks={checks} signs={signs} spellings={spellings} />
      {challengeCard}
    </div>
  );
}
