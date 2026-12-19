"use client";

import React from "react";
import { CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import type { FldDescription } from "./fld-describe";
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

/** One check's verdict: a headline coloured by tone, the explanation lines, and the idea of a proof when one is due. */
export function FldVerdictPanel({ description: d, title, formula, proofLabel, proofLink, isProven = false }: FldVerdictPanelProps) {
  const tone = isProven && d.tone === "wait" ? "ok" : d.tone;
  const icon = match(tone)
    .with("ok", () => <CheckCircle2 className="h-5 w-5 shrink-0" />)
    .with("bad", () => <XCircle className="h-5 w-5 shrink-0" />)
    .otherwise(() => <CircleHelp className="h-5 w-5 shrink-0" />);
  const verdictLines = map(d.lines, (line, i) => (
    <span key={i} className={fld.line()}><RichMathText text={line} /></span>
  ));
  const linkedProof = d.isLinked ? (
    <a href="#fld-proof" className="mt-1.5 block font-semibold text-primary underline-offset-2 hover:underline">
      <RichMathText text={proofLink} />
    </a>
  ) : null;
  const proofBox = d.proof ? (
    <div className={fld.proof({ className: "mt-3" })}>
      <span className={fld.label()}>{proofLabel}</span>
      <RichMathText text={d.proof} />
      {linkedProof}
    </div>
  ) : null;
  return (
    <div className={fld.verdict({ tone })}>
      <span className={fld.label()}><RichMathText text={title} /></span>
      <span className={fld.line({ className: "mb-2" })}><RichMathText text={formula} /></span>
      <span className={fld.verdictHead()}>
        {icon}
        <RichMathText text={d.headline} />
      </span>
      <div className="space-y-1">
        {verdictLines}
      </div>
      {proofBox}
    </div>
  );
}
