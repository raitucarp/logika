"use client";

import React from "react";
import type { CauchySameConfiguration } from "@/data/schema/cauchy-lab";
import { CauchyChips, CauchyLimitRow, CauchyEpsilonChips } from "./CauchyControls";
import { useCauchySame } from "./use-cauchy-same";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { SameReadout, TuningCharts } from "./CauchySameCard-parts";

interface CauchySameCardProps {
  readonly configuration: CauchySameConfiguration;
  readonly mark: string;
}

/**
 * Lab 2 · the same-note checker: two tunings f and g of one string, and underneath their difference f − g.
 * They are the same note, f ≎ g, when f − g tends to 0: for every ε there is an ℓ with |(f − g)(n)| < ε beyond ℓ.
 */
export function CauchySameCard({ configuration, mark }: CauchySameCardProps) {
  const state = useCauchySame(configuration, mark);
  const { pair, result, slots } = state;

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <CauchyChips
        label={configuration.pairsLabel}
        items={configuration.pairs}
        active={state.pairIndex}
        onPick={state.choosePair}
      />
      <CauchyEpsilonChips
        label={configuration.epsilonLabel}
        epsilons={configuration.epsilons}
        active={state.epsilonIndex}
        onPick={state.chooseEpsilon}
      />
      <CauchyLimitRow
        label={configuration.thresholdLabel}
        limit={state.ell}
        maxLimit={state.maxLimit}
        findLabel={configuration.findLabel}
        zoomLabel={configuration.zoomLabel}
        isZoomed={state.isZoomed}
        onLimitChange={state.setLimit}
        onFind={state.find}
        onZoom={state.toggleZoom}
      />

      <TuningCharts state={state} mark={mark} configuration={configuration} slots={slots} pair={pair} />

      <SameReadout state={state} configuration={configuration} slots={slots} result={result} pair={pair} />
    </LabCard>
  );
}
