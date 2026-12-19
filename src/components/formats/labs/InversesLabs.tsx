"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { InversesLabConfig } from "@/data/schema/inverses-lab";
import { InvBenchCard } from "./InvBenchCard";
import { InvProofCard } from "./InvProofCard";
import { InvScribe3DCard } from "./InvScribe3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "invers-fungsi" topic: the two-way dictionary bench, left meets right, and the 3D writing table. */
export function InversesLabs({ config, challenge }: { readonly config?: InversesLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const { signs, spellings, checks } = config;
  const sets = { domain: config.domainTex, codomain: config.codomainTex };
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <InvBenchCard config={config.bench} checks={checks} signs={signs} spellings={spellings} sets={sets} />
      <InvProofCard config={config.proof} signs={signs} spellings={spellings} />
      <InvScribe3DCard config={config.strip} checks={checks} signs={signs} spellings={spellings} />
      {challengeCard}
    </div>
  );
}
