"use client";

import React from "react";
import { CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import type { FldDescription } from "./fld-describe";
import { fld } from "./OrderedFieldsLabs.styles";

interface FldVerdictPanelProps {
  description: FldDescription;
  /** The law's name and formula, shown as the panel's title. */
  title: string;
  formula: string;
  proofLabel: string;
  proofLink: string;
  /** The panel shows a finished proof's tone (green) once the proofs were read out on the beach. */
  proven?: boolean;
}

/** One check's verdict: a headline coloured by tone, the explanation lines, and the idea of a proof when one is due. */
export function FldVerdictPanel({ description: d, title, formula, proofLabel, proofLink, proven = false }: FldVerdictPanelProps) {
  const tone = proven && d.tone === "wait" ? "ok" : d.tone;
  const icon = match(tone)
    .with("ok", () => <CheckCircle2 className="h-5 w-5 shrink-0" />)
    .with("bad", () => <XCircle className="h-5 w-5 shrink-0" />)
    .otherwise(() => <CircleHelp className="h-5 w-5 shrink-0" />);
  return (
    <div className={fld.verdict({ tone })}>
      <span className={fld.label()}><RichMathText text={title} /></span>
      <span className={fld.line({ className: "mb-2" })}><RichMathText text={formula} /></span>
      <span className={fld.verdictHead()}>
        {icon}
        <RichMathText text={d.headline} />
      </span>
      <div className="space-y-1">
        {map(d.lines, (line, i) => (
          <span key={i} className={fld.line()}><RichMathText text={line} /></span>
        ))}
      </div>
      {d.proof && (
        <div className={fld.proof({ className: "mt-3" })}>
          <span className={fld.label()}>{proofLabel}</span>
          <RichMathText text={d.proof} />
          {d.linked && (
            <a href="#fld-proof" className="mt-1.5 block font-semibold text-primary underline-offset-2 hover:underline">
              <RichMathText text={proofLink} />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
