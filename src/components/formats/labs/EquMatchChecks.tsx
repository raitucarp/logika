"use client";

import React from "react";
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import type { CheckLine, CheckTone } from "./equ-check-lines";
import { equ } from "./EquinumerosityLabs.styles";

const Icon = ({ tone }: { readonly tone: CheckTone }) =>
  match(tone)
    .with("ok", () => <CheckCircle2 className={equ.checkIcon({ tone })} />)
    .with("fail", () => <XCircle className={equ.checkIcon({ tone })} />)
    .with("skip", () => <CircleDashed className={equ.checkIcon({ tone })} />)
    .exhaustive();

/** The bench's three checks and its verdict: a bijection shows "sama banyak", whatever the size of the rows. */
export function EquMatchChecks({
  lines,
  isBijective,
  yes,
  no,
  note,
}: {
  readonly lines: CheckLine[];
  readonly isBijective: boolean;
  readonly yes: string;
  readonly no: string;
  readonly note: string;
}) {
  const checkRows = map(lines, ({ id, tone, label, text }) => (
    <div key={id} className={equ.check({ tone })}>
      <Icon tone={tone} />
      <span>
        <span className={equ.checkLabel()}>{label}</span>
        <RichMathText text={text} />
      </span>
    </div>
  ));
  const verdictText = isBijective ? yes : no;
  const failNote = !isBijective ? <RichLine className={equ.note()} text={note} /> : null;
  return (
    <div className={equ.panel()}>
      {checkRows}
      <RichLine className={equ.verdict({ ok: isBijective })} text={verdictText} />
      {failNote}
    </div>
  );
}
