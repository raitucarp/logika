"use client";

import React from "react";
import { map } from "lodash-es";
import type { FldProofConfig } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FldProofZ } from "./FldProofZ";
import { FldSqrtPanel } from "./FldSqrtPanel";
import { useFldProof, type FldProofTab } from "./use-fld-proof";
import { LabHeading } from "./LabHeading";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";

const FLD_PROOF_CARD_SHAPE = { id: "fld-proof", className: surface({ padding: "lg", className: "scroll-mt-24 space-y-5" }) } as const;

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
      <button
        key={id}
        type={BUTTON_TYPE}
        aria-pressed={id === state.tab}
        onClick={chooseTab}
        className={lab.segmentItem({ active: id === state.tab })}
      >
        <RichMathText text={label} />
      </button>
    );
  });
  const tabPanel = state.tab === "z" ? <FldProofZ config={config} state={state} /> : <FldSqrtPanel w={config.sqrt} state={state} />;
  return (
    <section {...FLD_PROOF_CARD_SHAPE}>
      <LabHeading tone={LAB_TONES.secondary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />

      <div className={LAB_LOOKS.segment}>{tabButtons}</div>

      {tabPanel}
    </section>
  );
}
