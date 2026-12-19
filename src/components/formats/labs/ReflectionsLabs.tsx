"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { ReflectionsLabConfig } from "@/data/schema/reflections-lab";
import { ReflEncodingCard } from "./ReflEncodingCard";
import { ReflMembershipCard } from "./ReflMembershipCard";
import { ReflSentenceCard } from "./ReflSentenceCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Bespoke labs of "renungan-relasi": the three objections to "a relation IS a set". */
export function ReflectionsLabs({
  config,
  challenge,
}: {
  readonly config?: ReflectionsLabConfig;
  readonly challenge?: LabChallengeConfig;
}) {
  if (!config) return null;

  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <ReflEncodingCard config={config.encodings} />
      <ReflMembershipCard config={config.membership} />
      <ReflSentenceCard config={config.sentence} />
      {challengeCard}
    </div>
  );
}
