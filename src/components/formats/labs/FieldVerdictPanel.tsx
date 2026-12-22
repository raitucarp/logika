"use client";

import React from "react";
import { PiCheckCircleBold, PiQuestionBold, PiXCircleBold } from "react-icons/pi";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import type { FieldDescription } from "./field-describe";
import { LAB_STACKS } from "./lab-looks";
import { field } from "./OrderedFieldsLabs.styles";

interface FieldVerdictPanelProps {
  readonly description: FieldDescription;
  /** The law's name and formula, shown as the panel's title. */
  readonly title: string;
  readonly formula: string;
  readonly proofLabel: string;
  readonly proofLink: string;
  /** The panel shows a finished proof's tone (green) once the proofs were read out on the beach. */
  readonly isProven?: boolean;
}

const FIELD_VERDICT_PANEL = {
  verdictIcon: { className: "h-5 w-5 shrink-0" },
  proofAnchor: {
    href: "#fld-proof",
    className: "mt-1.5 block font-semibold text-primary underline-offset-2 hover:underline",
  },
  proofBox: { className: field.proof({ className: "mt-3" }) },
  formulaLine: { className: field.line({ className: "mb-2" }) },
} as const;

const whenOk = () => <PiCheckCircleBold {...FIELD_VERDICT_PANEL.verdictIcon} />;
const whenBad = () => <PiXCircleBold {...FIELD_VERDICT_PANEL.verdictIcon} />;
const otherwiseIcon = () => <PiQuestionBold {...FIELD_VERDICT_PANEL.verdictIcon} />;
const renderVerdictLine = (line: string, index: number) => (
  <span key={index} className={field.line()}>
    <RichMathText text={line} />
  </span>
);

/** One check's verdict: a headline coloured by tone, the explanation lines, and the idea of a proof when one is due. */
export function FieldVerdictPanel({
  description,
  title,
  formula,
  proofLabel,
  proofLink,
  isProven = false,
}: FieldVerdictPanelProps) {
  const tone = isProven && description.tone === "wait" ? "ok" : description.tone;
  const icon = match(tone).with("ok", whenOk).with("bad", whenBad).otherwise(otherwiseIcon);
  const verdictLines = map(description.lines, renderVerdictLine);
  const linkedProof = description.isLinked ? (
    <a {...FIELD_VERDICT_PANEL.proofAnchor}>
      <RichMathText text={proofLink} />
    </a>
  ) : null;
  const proofBox = description.proof ? (
    <LabelledRow className={FIELD_VERDICT_PANEL.proofBox.className} label={proofLabel} labelClassName={field.label()}>
      <RichMathText text={description.proof} />
      {linkedProof}
    </LabelledRow>
  ) : null;
  return (
    <div className={field.verdict({ tone })}>
      <span className={field.label()}>
        <RichMathText text={title} />
      </span>
      <span {...FIELD_VERDICT_PANEL.formulaLine}>
        <RichMathText text={formula} />
      </span>
      <span className={field.verdictHead()}>
        {icon}
        <RichMathText text={description.headline} />
      </span>
      <div className={LAB_STACKS.closest}>{verdictLines}</div>
      {proofBox}
    </div>
  );
}
