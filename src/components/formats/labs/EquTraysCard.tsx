"use client";

import React from "react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EquReflPanel, EquSymPanel, EquTransPanel } from "./EquRelationPanels";
import { EquEnumPanel } from "./EquEnumPanel";
import { EquUnionPanel } from "./EquUnionPanel";
import { EquNatPanel } from "./EquNatPanel";
import { useEquTrays } from "./use-equ-trays";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

/**
 * Lab 2 · three trays: Id_A, f reversed into f⁻¹, and f chained with g show that ≈ is reflexive, symmetric and
 * transitive; an enumeration of A pushed through f enumerates B; two disjoint trays merge; an endless guest book
 * cleaned of repeats pairs the guests with ℕ.
 */
export function EquTraysCard({ config }: { readonly config: EquTraysConfig }) {
  const bench = useEquTrays(config);
  const tab = find(config.tabs, { id: bench.state.tab }) ?? config.tabs[0];
  const props = { config, bench };
  const panel = match(tab?.id ?? "refl")
    .with("refl", () => <EquReflPanel {...props} />)
    .with("sym", () => <EquSymPanel {...props} />)
    .with("trans", () => <EquTransPanel {...props} />)
    .with("enum", () => <EquEnumPanel {...props} />)
    .with("union", () => <EquUnionPanel {...props} />)
    .with("nat", () => <EquNatPanel {...props} />)
    .exhaustive();

  const tabButtons = map(config.tabs, ({ id, label }) => {
    const chooseTab = () => bench.setTab(id);
    return (
      <button key={id} type="button" onClick={chooseTab} className={lab.segmentItem({ active: id === tab?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const tabBody = tab ? (
    <div className={equ.layout()}>
      <p className={equ.note()}><RichMathText text={tab.intro} /></p>
      <div className={equ.texBox({ className: "self-start" })}><MathTex tex={tab.claimTex} /></div>
    </div>
  ) : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>
      <div className={lab.segment({ className: "w-fit flex-wrap" })}>
        {tabButtons}
      </div>
      {tabBody}
      {panel}
    </section>
  );
}
