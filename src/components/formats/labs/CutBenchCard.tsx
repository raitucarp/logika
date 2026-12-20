"use client";

import React, { useState } from "react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CutBenchConfiguration, CutBenchTab } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { CutUnionPanel } from "./CutUnionPanel";
import { CutOperationPanel } from "./CutOperationPanel";
import { CutEmbedPanel } from "./CutEmbedPanel";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";
import type { CutTabWords } from "@/data/schema/cuts-lab-bench";

const TAB_ROLE = "tab";

const CUT_BENCH_CARD = {
  sumPanel: { kind: "sum" },
  negativePanel: { kind: "neg" },
  timesPanel: { kind: "times" },
  tabList: { className: cut.tabs(), role: "tablist" },
} as const;

interface CutBenchCardProps {
  readonly configuration: CutBenchConfiguration;
}

/**
 * Lab 2 · the flood bench: the union of the floods is the least upper bound (completeness), and cuts are added,
 * negated and multiplied mark by mark; the fractions sit among them as p_ℝ.
 */
export function CutBenchCard({ configuration }: CutBenchCardProps) {
  const [tabId, setTab] = useState<CutBenchTab>(configuration.tabs[0]?.id ?? "union");
  const tab = find(configuration.tabs, { id: tabId }) ?? configuration.tabs[0];
  const whenUnion = () => <CutUnionPanel words={configuration.union} legend={configuration.legend} />;
  const whenSum = () => {
    const sumPanelKey = "sum";
    return (
      <CutOperationPanel
        key={sumPanelKey}
        {...CUT_BENCH_CARD.sumPanel}
        words={configuration.sum}
        levels={configuration.levels}
        legend={configuration.legend}
      />
    );
  };
  const whenNegative = () => {
    const negativePanelKey = "neg";
    return (
      <CutOperationPanel
        key={negativePanelKey}
        {...CUT_BENCH_CARD.negativePanel}
        words={configuration.negative}
        levels={configuration.levels}
        legend={configuration.legend}
      />
    );
  };
  const whenTimes = () => {
    const timesPanelKey = "times";
    return (
      <CutOperationPanel
        key={timesPanelKey}
        {...CUT_BENCH_CARD.timesPanel}
        words={configuration.times}
        levels={configuration.levels}
        legend={configuration.legend}
      />
    );
  };
  const whenEmbed = () => (
    <CutEmbedPanel words={configuration.embed} levels={configuration.levels} legend={configuration.legend} />
  );
  const body = match(tabId)
    .with("union", whenUnion)
    .with("sum", whenSum)
    .with("neg", whenNegative)
    .with("times", whenTimes)
    .with("embed", whenEmbed)
    .exhaustive();
  const renderTabButton = ({ id, label }: CutTabWords) => {
    const chooseTab = () => setTab(id);
    const tabClassName = lab.toggle({ active: id === tabId, outlined: true });
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        role={TAB_ROLE}
        aria-selected={id === tabId}
        onClick={chooseTab}
        className={tabClassName}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const tabButtons = map(configuration.tabs, renderTabButton);
  const tabIntro = tab ? <RichLine className={cut.note()} text={tab.intro} /> : null;
  const tabDefinition = tab ? <FormulaBox className={cut.texBox()} tex={tab.definitionTex} /> : null;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <div {...CUT_BENCH_CARD.tabList}>{tabButtons}</div>
      {tabIntro}
      {tabDefinition}
      {body}
    </LabCard>
  );
}
