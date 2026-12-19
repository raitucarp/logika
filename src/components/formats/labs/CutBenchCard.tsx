"use client";

import React, { useState } from "react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { CutBenchConfig, CutBenchTab } from "@/data/schema/cuts-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CutUnionPanel } from "./CutUnionPanel";
import { CutOpPanel } from "./CutOpPanel";
import { CutEmbedPanel } from "./CutEmbedPanel";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

/**
 * Lab 2 · the flood bench: the union of the floods is the least upper bound (completeness), and cuts are added,
 * negated and multiplied mark by mark; the fractions sit among them as p_ℝ.
 */
export function CutBenchCard({ config }: { readonly config: CutBenchConfig }) {
  const [tabId, setTab] = useState<CutBenchTab>(config.tabs[0]?.id ?? "union");
  const tab = find(config.tabs, { id: tabId }) ?? config.tabs[0];
  const body = match(tabId)
    .with("union", () => <CutUnionPanel words={config.union} legend={config.legend} />)
    .with("sum", () => <CutOpPanel key="sum" kind="sum" words={config.sum} levels={config.levels} legend={config.legend} />)
    .with("neg", () => <CutOpPanel key="neg" kind="neg" words={config.neg} levels={config.levels} legend={config.legend} />)
    .with("times", () => <CutOpPanel key="times" kind="times" words={config.times} levels={config.levels} legend={config.legend} />)
    .with("embed", () => <CutEmbedPanel words={config.embed} levels={config.levels} legend={config.legend} />)
    .exhaustive();

  const tabButtons = map(config.tabs, ({ id, label }) => {
    const chooseTab = () => setTab(id);
    return (
      <button key={id} type="button" role="tab" aria-selected={id === tabId} onClick={chooseTab} className={lab.toggle({ active: id === tabId, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const tabIntro = tab ? <p className={cut.note()}><RichMathText text={tab.intro} /></p> : null;
  const tabDefinition = tab ? <div className={cut.texBox()}><MathTex tex={tab.defTex} /></div> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>
      <div className={cut.tabs()} role="tablist">
        {tabButtons}
      </div>
      {tabIntro}
      {tabDefinition}
      {body}
    </section>
  );
}
