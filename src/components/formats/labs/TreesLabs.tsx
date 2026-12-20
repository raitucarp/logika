"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { TreesLabConfiguration } from "@/data/schema/trees-lab";
import { TreeCheckerCard } from "./TreeCheckerCard";
import { TreeBranchCard } from "./TreeBranchCard";
import { TreeKonig3DCard } from "./TreeKonig3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface TreesLabsProps {
  readonly configuration?: TreesLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "pohon" topic: tree checker, successor & branch explorer, 3D banyan for Kőnig's lemma. */
export function TreesLabs({ configuration, challenge }: TreesLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <TreeCheckerCard configuration={configuration.checker} />
      <TreeBranchCard configuration={configuration.explorer} />
      <TreeKonig3DCard configuration={configuration.konig} />
      {challengeCard}
    </div>
  );
}
