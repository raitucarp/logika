"use client";

import React from "react";
import { map } from "lodash-es";
import type { FieldProofConfiguration } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FieldProofZ } from "./FieldProofZ";
import { FieldSquareRootPanel } from "./FieldSquareRootPanel";
import { useFieldProof, type FieldProofTab } from "./use-field-proof";
import { LabHeading } from "./LabHeading";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";

interface RenderTabButtonInput {
  id: FieldProofTab;
  label: string;
}

const FIELD_PROOF_CARD_SHAPE = {
  id: "fld-proof",
  className: surface({ padding: "lg", className: "scroll-mt-24 space-y-5" }),
} as const;

interface FieldProofCardProps {
  readonly configuration: FieldProofConfiguration;
}

/**
 * Lab 2 · Haruna asks for proofs. First tab: the source's three proofs for ℤ (associativity of +, the additive
 * inverse [b, a], distributivity), recomputed line by line from representatives the learner picks. Second tab:
 * the √2 cut has no greatest member, by the source's step q = (2p + 2)/(p + 2), checked exactly and iterated.
 */
export function FieldProofCard({ configuration }: FieldProofCardProps) {
  const state = useFieldProof(configuration);
  const tabs: { id: FieldProofTab; label: string }[] = [
    { id: "z", label: configuration.zTab },
    { id: "sqrt", label: configuration.squareRootTab },
  ];
  const renderTabButton = ({ id, label }: RenderTabButtonInput) => {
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
  };

  const tabButtons = map(tabs, renderTabButton);
  const tabPanel =
    state.tab === "z" ? (
      <FieldProofZ configuration={configuration} state={state} />
    ) : (
      <FieldSquareRootPanel words={configuration.squareRoot} state={state} />
    );
  return (
    <section {...FIELD_PROOF_CARD_SHAPE}>
      <LabHeading
        tone={LAB_TONES.secondary}
        eyebrow={configuration.eyebrow}
        title={configuration.title}
        hint={configuration.hint}
      />

      <div className={LAB_LOOKS.segment}>{tabButtons}</div>

      {tabPanel}
    </section>
  );
}
