"use client";

import React from "react";
import { CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import type { FldDescription } from "./fld-describe";
import { LAB_STACKS } from "./lab-looks";
import { fld } from "./OrderedFieldsLabs.styles";

interface FldVerdictPanelProps {
  readonly description: FldDescription;
  /** The law's name and formula, shown as the panel's title. */
  readonly title: string;
  readonly formula: string;
  readonly proofLabel: string;
  readonly proofLink: string;
  /** The panel shows a finished proof's tone (green) once the proofs were read out on the beach. */
  readonly isProven?: boolean;
}

const FLD_VERDICT_PANEL = {
  verdictIcon: { className: "h-5 w-5 shrink-0" },
  proofAnchor: { href: "#fld-proof", className: "mt-1.5 block font-semibold text-primary underline-offset-2 hover:underline" },
  proofBox: { className: fld.proof({ className: "mt-3" }) },
  formulaLine: { className: fld.line({ className: "mb-2" }) },
} as const;

/** One check's verdict: a headline coloured by tone, the explanation lines, and the idea of a proof when one is due. */
export function FldVerdictPanel({ description: d, title, formula, proofLabel, proofLink, isProven = false }: FldVerdictPanelProps) {
  const tone = isProven && d.tone === "wait" ? "ok" : d.tone;
  const icon = match(tone)
    .with("ok", () => <CheckCircle2 {...FLD_VERDICT_PANEL.verdictIcon} />)
    .with("bad", () => <XCircle {...FLD_VERDICT_PANEL.verdictIcon} />)
    .otherwise(() => <CircleHelp {...FLD_VERDICT_PANEL.verdictIcon} />);
  const verdictLines = map(d.lines, (line, i) => (
    <span key={i} className={fld.line()}>
      <RichMathText text={line} />
    </span>
  ));
  const linkedProof = d.isLinked ? (
    <a {...FLD_VERDICT_PANEL.proofAnchor}>
      <RichMathText text={proofLink} />
    </a>
  ) : null;
  const proofBox = d.proof ? (
    <LabelledRow className={FLD_VERDICT_PANEL.proofBox.className} label={proofLabel} labelClassName={fld.label()}>
      <RichMathText text={d.proof} />
      {linkedProof}
    </LabelledRow>
  ) : null;
  return (
    <div className={fld.verdict({ tone })}>
      <span className={fld.label()}>
        <RichMathText text={title} />
      </span>
      <span {...FLD_VERDICT_PANEL.formulaLine}>
        <RichMathText text={formula} />
      </span>
      <span className={fld.verdictHead()}>
        {icon}
        <RichMathText text={d.headline} />
      </span>
      <div className={LAB_STACKS.closest}>{verdictLines}</div>
      {proofBox}
    </div>
  );
}
