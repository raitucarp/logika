"use client";

import React from "react";
import type { CountBenchConfiguration, CountNames } from "@/data/schema/cantor-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { CountComparePanel } from "./CountComparePanel";
import { CountTrapPanel } from "./CountTrapPanel";
import { useCountBench } from "./use-count-bench";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { count } from "./CantorLabs.styles";

interface CountBenchCardProps {
  readonly configuration: CountBenchConfiguration;
  readonly names: CountNames;
}

/**
 * Lab 2 · Babe Sanip's bench. Comparing: an injection A → B shows A ⪯ B; it may fail to turn round, and with
 * no bijection A ≺ B. Bang Jali's riddle: no way of giving every list of ℘(A) its own house of A.
 */
export function CountBenchCard({ configuration, names }: CountBenchCardProps) {
  const bench = useCountBench(configuration, names.houses);
  const isComparing = bench.state.mode === "compare";
  const showCompare = () => bench.setMode("compare");
  const showTrap = () => bench.setMode("trap");
  const modePanel = isComparing ? (
    <CountComparePanel configuration={configuration.compare} bench={bench} />
  ) : (
    <CountTrapPanel configuration={configuration.trap} bench={bench} houses={names.houses} />
  );
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={count.row()}>
        <div className={lab.segment()}>
          <button type={BUTTON_TYPE} onClick={showCompare} className={lab.segmentItem({ active: isComparing })}>
            {configuration.compare.modeLabel}
          </button>
          <button type={BUTTON_TYPE} onClick={showTrap} className={lab.segmentItem({ active: !isComparing })}>
            {configuration.trap.modeLabel}
          </button>
        </div>
      </div>
      {modePanel}
    </LabCard>
  );
}
