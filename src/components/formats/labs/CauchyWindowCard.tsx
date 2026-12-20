"use client";

import React from "react";
import type { CauchyWindowConfiguration } from "@/data/schema/cauchy-lab";
import { CauchyChips, CauchyLimitRow, CauchyEpsilonChips } from "./CauchyControls";
import { useCauchyWindow } from "./use-cauchy-window";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { WindowReadout, TermsChart } from "./CauchyWindowCard-parts";

interface CauchyWindowCardProps {
  readonly configuration: CauchyWindowConfiguration;
  readonly mark: string;
}

/**
 * Lab 1 · the ε-window bench: Ita plays a sequence of tunings, Bapa Lodo names a band ε, and the bench looks for
 * an ℓ beyond which every two tunings lie closer than ε (or shows the pair that defeats ℓ).
 */
export function CauchyWindowCard({ configuration, mark }: CauchyWindowCardProps) {
  const state = useCauchyWindow(configuration, mark);
  const { preset, result, slots } = state;

  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <CauchyChips
        label={configuration.sequenceLabel}
        items={configuration.presets}
        active={state.presetIndex}
        onPick={state.choosePreset}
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

      <TermsChart configuration={configuration} slots={slots} state={state} mark={mark} />

      <WindowReadout
        state={state}
        configuration={configuration}
        mark={mark}
        slots={slots}
        result={result}
        preset={preset}
      />
    </LabCard>
  );
}
