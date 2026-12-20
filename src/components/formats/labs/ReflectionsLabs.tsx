"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { ReflectionsLabConfiguration } from "@/data/schema/reflections-lab";
import { ReflexiveEncodingCard } from "./ReflexiveEncodingCard";
import { ReflexiveMembershipCard } from "./ReflexiveMembershipCard";
import { ReflexiveSentenceCard } from "./ReflexiveSentenceCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface ReflectionsLabsProps {
  readonly configuration?: ReflectionsLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Bespoke labs of "renungan-relasi": the three objections to "a relation IS a set". */
export function ReflectionsLabs({ configuration, challenge }: ReflectionsLabsProps) {
  if (!configuration) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <ReflexiveEncodingCard configuration={configuration.encodings} />
      <ReflexiveMembershipCard configuration={configuration.membership} />
      <ReflexiveSentenceCard configuration={configuration.sentence} />
      {challengeCard}
    </div>
  );
}
