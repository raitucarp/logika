"use client";

import React from "react";
import type { CauSameConfig } from "@/data/schema/cauchy-lab";
import { CauChips, CauEllRow, CauEpsChips } from "./CauControls";
import { useCauSame } from "./use-cau-same";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { SameReadout, TuningCharts } from "./CauSameCard-parts";

/**
 * Lab 2 · the same-note checker: two tunings f and g of one string, and underneath their difference f − g.
 * They are the same note, f ≎ g, when f − g tends to 0: for every ε there is an ℓ with |(f − g)(n)| < ε beyond ℓ.
 */
export function CauSameCard({ config, mark }: { readonly config: CauSameConfig; readonly mark: string }) {
  const st = useCauSame(config, mark);
  const { pair, result, slots } = st;

  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <CauChips label={config.pairsLabel} items={config.pairs} active={st.pairIdx} onPick={st.choosePair} />
      <CauEpsChips label={config.epsLabel} epsilons={config.epsilons} active={st.epsIdx} onPick={st.chooseEps} />
      <CauEllRow
        label={config.ellLabel}
        ell={st.ell}
        maxEll={st.maxEll}
        findLabel={config.findLabel}
        zoomLabel={config.zoomLabel}
        isZoomed={st.isZoomed}
        onEll={st.setEll}
        onFind={st.find}
        onZoom={st.toggleZoom}
      />

      <TuningCharts st={st} mark={mark} config={config} slots={slots} pair={pair} />

      <SameReadout st={st} config={config} slots={slots} result={result} pair={pair} />
    </LabCard>
  );
}
