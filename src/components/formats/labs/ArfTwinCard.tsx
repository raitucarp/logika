"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { useArfTwin, type ArfTwinTab } from "./use-arf-twin";
import { ArfTwinPanel } from "./ArfTwinPanel";
import { ArfOddPanel } from "./ArfOddPanel";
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
      <button key={t} type="button" onClick={chooseTab} className={lab.segmentItem({ active: t === st.tab })}>
        {config.tabs[t]}
      </button>
    );
  });
  const tabPanel = st.tab === "twin" ? <ArfTwinPanel config={config} tex={tex} st={st} /> : <ArfOddPanel config={config} tex={tex} st={st} />;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>
      <div className={lab.segment({ className: "w-fit" })}>
        {tabButtons}
      </div>
      {tabPanel}
    </section>
  );
}
