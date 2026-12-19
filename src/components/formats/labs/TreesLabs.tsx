"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { TreesLabConfig } from "@/data/schema/trees-lab";
import { TreCheckerCard } from "./TreCheckerCard";
import { TreBranchCard } from "./TreBranchCard";
import { TreKonig3DCard } from "./TreKonig3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "pohon" topic: tree checker, successor & branch explorer, 3D banyan for Kőnig's lemma. */
export function TreesLabs({ config, challenge }: { readonly config?: TreesLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <TreCheckerCard config={config.checker} />
      <TreBranchCard config={config.explorer} />
      <TreKonig3DCard config={config.konig} />
      {challengeCard}
    </div>
  );
}
