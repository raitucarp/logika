"use client";

import React, { useState } from "react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CutBenchConfig, CutBenchTab } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { CutUnionPanel } from "./CutUnionPanel";
import { CutOpPanel } from "./CutOpPanel";
import { CutEmbedPanel } from "./CutEmbedPanel";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

const TAB_ROLE = "tab";

const CUT_BENCH_CARD = {
  sumPanel: { kind: "sum" },
  negPanel: { kind: "neg" },
  timesPanel: { kind: "times" },
  tabList: { className: cut.tabs(), role: "tablist" },
} as const;

/**
 * Lab 2 · the flood bench: the union of the floods is the least upper bound (completeness), and cuts are added,
 * negated and multiplied mark by mark; the fractions sit among them as p_ℝ.
 */
export function CutBenchCard({ config }: { readonly config: CutBenchConfig }) {
  const [tabId, setTab] = useState<CutBenchTab>(config.tabs[0]?.id ?? "union");
  const tab = find(config.tabs, { id: tabId }) ?? config.tabs[0];
  const body = match(tabId)
    .with("union", () => <CutUnionPanel words={config.union} legend={config.legend} />)
    .with("sum", () => {
      const sumPanelKey = "sum";
      return <CutOpPanel key={sumPanelKey} {...CUT_BENCH_CARD.sumPanel} words={config.sum} levels={config.levels} legend={config.legend} />;
    })
    .with("neg", () => {
      const negPanelKey = "neg";
      return <CutOpPanel key={negPanelKey} {...CUT_BENCH_CARD.negPanel} words={config.neg} levels={config.levels} legend={config.legend} />;
    })
    .with("times", () => {
      const timesPanelKey = "times";
      return (
        <CutOpPanel key={timesPanelKey} {...CUT_BENCH_CARD.timesPanel} words={config.times} levels={config.levels} legend={config.legend} />
      );
    })
    .with("embed", () => <CutEmbedPanel words={config.embed} levels={config.levels} legend={config.legend} />)
    .exhaustive();

  const tabButtons = map(config.tabs, ({ id, label }) => {
    const chooseTab = () => setTab(id);
    const tabClassName = lab.toggle({ active: id === tabId, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} role={TAB_ROLE} aria-selected={id === tabId} onClick={chooseTab} className={tabClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const tabIntro = tab ? <RichLine className={cut.note()} text={tab.intro} /> : null;
  const tabDefinition = tab ? <FormulaBox className={cut.texBox()} tex={tab.defTex} /> : null;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <div {...CUT_BENCH_CARD.tabList}>{tabButtons}</div>
      {tabIntro}
      {tabDefinition}
      {body}
    </LabCard>
  );
}
