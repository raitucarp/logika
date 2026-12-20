"use client";

import React from "react";
import type { OrdersHasseConfiguration } from "@/data/schema/orders-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface StrictnessTabsProps {
  readonly configuration: OrdersHasseConfiguration;
  readonly chooseLoose: () => void;
  readonly isStrict: boolean;
  readonly chooseStrict: () => void;
}

/** Read the order as ≤ or as <. */
export function StrictnessTabs({ configuration, chooseLoose, isStrict, chooseStrict }: StrictnessTabsProps) {
  return (
    <LabelledRow className={prop.row()} label={configuration.modeLabel}>
      <div className={lab.segment()}>
        <button type={BUTTON_TYPE} onClick={chooseLoose} className={lab.segmentItem({ active: !isStrict })}>
          {configuration.nonStrictLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={chooseStrict} className={lab.segmentItem({ active: isStrict })}>
          {configuration.strictLabel}
        </button>
      </div>
    </LabelledRow>
  );
}
