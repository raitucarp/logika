"use client";

import React from "react";
import type { CntBenchConfig, CntNames } from "@/data/schema/cantor-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { CntComparePanel } from "./CntComparePanel";
import { CntTrapPanel } from "./CntTrapPanel";
import { useCntBench } from "./use-cnt-bench";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";

/**
 * Lab 2 · Babe Sanip's bench. Comparing: an injection A → B shows A ⪯ B; it may fail to turn round, and with
 * no bijection A ≺ B. Bang Jali's riddle: no way of giving every list of ℘(A) its own house of A.
 */
export function CntBenchCard({ config, names }: { readonly config: CntBenchConfig; readonly names: CntNames }) {
  const bench = useCntBench(config, names.houses);
  const isComparing = bench.state.mode === "compare";
  const showCompare = () => bench.setMode("compare");
  const showTrap = () => bench.setMode("trap");
  const modePanel = isComparing ? (
    <CntComparePanel config={config.compare} bench={bench} />
  ) : (
    <CntTrapPanel config={config.trap} bench={bench} houses={names.houses} />
  );
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <div className={cnt.row()}>
        <div className={lab.segment()}>
          <button type={BUTTON_TYPE} onClick={showCompare} className={lab.segmentItem({ active: isComparing })}>
            {config.compare.modeLabel}
          </button>
          <button type={BUTTON_TYPE} onClick={showTrap} className={lab.segmentItem({ active: !isComparing })}>
            {config.trap.modeLabel}
          </button>
        </div>
      </div>
      {modePanel}
    </LabCard>
  );
}
