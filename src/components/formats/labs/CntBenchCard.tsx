"use client";

import React from "react";
import type { CntBenchConfig, CntNames } from "@/data/schema/cantor-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CntComparePanel } from "./CntComparePanel";
import { CntTrapPanel } from "./CntTrapPanel";
import { useCntBench } from "./use-cnt-bench";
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
  const modePanel = isComparing ? <CntComparePanel config={config.compare} bench={bench} /> : <CntTrapPanel config={config.trap} bench={bench} houses={names.houses} />;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>
      <div className={cnt.row()}>
        <div className={lab.segment()}>
          <button type="button" onClick={showCompare} className={lab.segmentItem({ active: isComparing })}>{config.compare.modeLabel}</button>
          <button type="button" onClick={showTrap} className={lab.segmentItem({ active: !isComparing })}>{config.trap.modeLabel}</button>
        </div>
      </div>
      {modePanel}
    </section>
  );
}
