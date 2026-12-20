"use client";

import React from "react";
import type { LabChallengeConfiguration } from "@/data/schema/interactive-items";
import type { OrdersLabConfiguration } from "@/data/schema/orders-lab";
import { OrderClassifierCard } from "./OrderClassifierCard";
import { OrderHasseCard } from "./OrderHasseCard";
import { OrderTerrace3DCard } from "./OrderTerrace3DCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { lab } from "./lab.styles";

interface OrdersLabsProps {
  readonly configuration?: OrdersLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

/** Labs of the "urutan" topic: order classifier, Hasse-diagram explorer, 3D stepped sanctuary. */
export function OrdersLabs({ configuration, challenge }: OrdersLabsProps) {
  if (!configuration) return null;
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <OrderClassifierCard
        configuration={configuration.classifier}
        stones={configuration.stones}
        properties={configuration.properties}
        classes={configuration.classes}
        copy={configuration.graph}
      />
      <OrderHasseCard configuration={configuration.hasse} />
      <OrderTerrace3DCard configuration={configuration.terrace} />
      {challengeCard}
    </div>
  );
}
