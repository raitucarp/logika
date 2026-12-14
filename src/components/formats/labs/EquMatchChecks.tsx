"use client";

import React from "react";
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import type { CheckLine, CheckTone } from "./equ-check-lines";
import { equ } from "./EquinumerosityLabs.styles";

const Icon = ({ tone }: { tone: CheckTone }) =>
  match(tone)
    .with("ok", () => <CheckCircle2 className={equ.checkIcon({ tone })} />)
    .with("fail", () => <XCircle className={equ.checkIcon({ tone })} />)
    .with("skip", () => <CircleDashed className={equ.checkIcon({ tone })} />)
    .exhaustive();

/** The bench's three checks and its verdict: a bijection shows "sama banyak", whatever the size of the rows. */
export function EquMatchChecks({ lines, bijective, yes, no, note }: { lines: CheckLine[]; bijective: boolean; yes: string; no: string; note: string }) {
  return (
    <div className={equ.panel()}>
      {map(lines, (l) => (
        <div key={l.id} className={equ.check({ tone: l.tone })}>
          <Icon tone={l.tone} />
          <span>
            <span className={equ.checkLabel()}>{l.label}</span>
            <RichMathText text={l.text} />
          </span>
        </div>
      ))}
      <p className={equ.verdict({ ok: bijective })}><RichMathText text={bijective ? yes : no} /></p>
      {!bijective && <p className={equ.note()}><RichMathText text={note} /></p>}
    </div>
  );
}
