"use client";

import React from "react";
import type { OrdersHasseConfig } from "@/data/schema/orders-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface StrictnessTabsProps {
  readonly config: OrdersHasseConfig;
  readonly chooseLoose: () => void;
  readonly isStrict: boolean;
  readonly chooseStrict: () => void;
}

/** Read the order as ≤ or as <. */
export function StrictnessTabs({ config, chooseLoose, isStrict, chooseStrict }: StrictnessTabsProps) {
  return (
    <LabelledRow className={prop.row()} label={config.modeLabel}>
      <div className={lab.segment()}>
        <button type={BUTTON_TYPE} onClick={chooseLoose} className={lab.segmentItem({ active: !isStrict })}>
          {config.nonStrictLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={chooseStrict} className={lab.segmentItem({ active: isStrict })}>
          {config.strictLabel}
        </button>
      </div>
    </LabelledRow>
  );
}
