"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArithmetizationTex, ArithmetizationTwinConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { useArithmetizationTwin, type ArithmetizationTwinTab } from "./use-arithmetization-twin";
import { ArithmetizationTwinPanel } from "./ArithmetizationTwinPanel";
import { ArithmetizationOddPanel } from "./ArithmetizationOddPanel";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";

const TABS: ArithmetizationTwinTab[] = ["twin", "odd"];

interface ArithmetizationTwinCardProps {
  readonly configuration: ArithmetizationTwinConfiguration;
  readonly tex: ArithmetizationTex;
}

/**
 * Lab 2 · the twin workbench: two builders across the Musi make ℤ in rival ways and get the same answers, joined by
 * a translation that keeps every operation; the second tab lines up the natural 0 against 0_ℤ, 0_ℚ and 0_ℝ.
 */
export function ArithmetizationTwinCard({ configuration, tex }: ArithmetizationTwinCardProps) {
  const state = useArithmetizationTwin(configuration);
  const renderTabButton = (tab: ArithmetizationTwinTab) => {
    const chooseTab = () => state.setTab(tab);
    return (
      <button
        key={tab}
        type={BUTTON_TYPE}
        onClick={chooseTab}
        className={lab.segmentItem({ active: tab === state.tab })}
      >
        {configuration.tabs[tab]}
      </button>
    );
  };
  const tabButtons = map(TABS, renderTabButton);
  const tabPanel =
    state.tab === "twin" ? (
      <ArithmetizationTwinPanel configuration={configuration} tex={tex} state={state} />
    ) : (
      <ArithmetizationOddPanel configuration={configuration} tex={tex} state={state} />
    );
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <div className={LAB_LOOKS.segment}>{tabButtons}</div>
      {tabPanel}
    </LabCard>
  );
}
