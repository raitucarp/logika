"use client";

import React from "react";
import type { LabChallengeConfig } from "@/data/schema/interactive-items";
import type { OrdersLabConfig } from "@/data/schema/orders-lab";
import { OrdClassifierCard } from "./OrdClassifierCard";
import { OrdHasseCard } from "./OrdHasseCard";
import { OrdTerrace3DCard } from "./OrdTerrace3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

/** Labs of the "urutan" topic: order classifier, Hasse-diagram explorer, 3D stepped sanctuary. */
export function OrdersLabs({ config, challenge }: { readonly config?: OrdersLabConfig; readonly challenge?: LabChallengeConfig }) {
  if (!config) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <OrdClassifierCard
        config={config.classifier}
        stones={config.stones}
        properties={config.properties}
        classes={config.classes}
        copy={config.graph}
      />
      <OrdHasseCard config={config.hasse} />
      <OrdTerrace3DCard config={config.terrace} />
      {challengeCard}
    </div>
  );
}
