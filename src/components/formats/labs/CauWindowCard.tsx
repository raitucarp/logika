"use client";

import React from "react";
import type { CauWindowConfig } from "@/data/schema/cauchy-lab";
import { CauChips, CauEllRow, CauEpsChips } from "./CauControls";
import { useCauWindow } from "./use-cau-window";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { WindowReadout, TermsChart } from "./CauWindowCard-parts";

/**
 * Lab 1 · the ε-window bench: Ita plays a sequence of tunings, Bapa Lodo names a band ε, and the bench looks for
 * an ℓ beyond which every two tunings lie closer than ε (or shows the pair that defeats ℓ).
 */
export function CauWindowCard({ config, mark }: { readonly config: CauWindowConfig; readonly mark: string }) {
  const st = useCauWindow(config, mark);
  const { preset, result, slots } = st;

  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <CauChips label={config.seqLabel} items={config.presets} active={st.presetIdx} onPick={st.choosePreset} />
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

      <TermsChart config={config} slots={slots} st={st} mark={mark} />

      <WindowReadout st={st} config={config} mark={mark} slots={slots} result={result} preset={preset} />
    </LabCard>
  );
}
