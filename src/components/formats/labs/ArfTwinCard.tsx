"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { useArfTwin, type ArfTwinTab } from "./use-arf-twin";
import { ArfTwinPanel } from "./ArfTwinPanel";
import { ArfOddPanel } from "./ArfOddPanel";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";

const TABS: ArfTwinTab[] = ["twin", "odd"];

/**
 * Lab 2 · the twin workbench: two builders across the Musi make ℤ in rival ways and get the same answers, joined by
 * a translation that keeps every operation; the second tab lines up the natural 0 against 0_ℤ, 0_ℚ and 0_ℝ.
 */
export function ArfTwinCard({ config, tex }: { readonly config: ArfTwinConfig; readonly tex: ArfTex }) {
  const st = useArfTwin(config);
  const tabButtons = map(TABS, (t) => {
    const chooseTab = () => st.setTab(t);
    return (
      <button key={t} type={BUTTON_TYPE} onClick={chooseTab} className={lab.segmentItem({ active: t === st.tab })}>
        {config.tabs[t]}
      </button>
    );
  });
  const tabPanel =
    st.tab === "twin" ? <ArfTwinPanel config={config} tex={tex} st={st} /> : <ArfOddPanel config={config} tex={tex} st={st} />;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <div className={LAB_LOOKS.segment}>{tabButtons}</div>
      {tabPanel}
    </LabCard>
  );
}
