"use client";

import React from "react";
import { map } from "lodash-es";
import type { FldProofConfig } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FldProofZ } from "./FldProofZ";
import { FldSqrtPanel } from "./FldSqrtPanel";
import { useFldProof, type FldProofTab } from "./use-fld-proof";
import { lab } from "./lab.styles";

/**
 * Lab 2 · Haruna asks for proofs. First tab: the source's three proofs for ℤ (associativity of +, the additive
 * inverse [b, a], distributivity), recomputed line by line from representatives the learner picks. Second tab:
 * the √2 cut has no greatest member, by the source's step q = (2p + 2)/(p + 2), checked exactly and iterated.
 */
export function FldProofCard({ config }: { readonly config: FldProofConfig }) {
  const state = useFldProof(config);
  const tabs: { id: FldProofTab; label: string }[] = [
    { id: "z", label: config.zTab },
    { id: "sqrt", label: config.sqrtTab },
  ];

  const tabButtons = map(tabs, ({ id, label }) => {
    const chooseTab = () => state.setTab(id);
    return (
      <button key={id} type="button" aria-pressed={id === state.tab} onClick={chooseTab} className={lab.segmentItem({ active: id === state.tab })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const tabPanel = state.tab === "z" ? <FldProofZ config={config} state={state} /> : <FldSqrtPanel w={config.sqrt} state={state} />;
  return (
    <section id="fld-proof" className={surface({ padding: "lg", className: "scroll-mt-24 space-y-5" })}>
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
