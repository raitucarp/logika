"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { every, filter, isEmpty, join, map } from "lodash-es";
import type { PtlNames, PtlReverseConfig } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fillSlots } from "./ptl-book-math";
import type { ReverseRow } from "./ptl-reverse-math";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

interface ClaimOneRow { readonly x: string; readonly y: string; readonly back: string | null; readonly isOk: boolean }
interface ClaimTwoRow { readonly y: string; readonly xs: string[]; readonly isOk: boolean }

interface PtlReverseClaimsProps {
  readonly config: PtlReverseConfig;
  readonly names: PtlNames;
  readonly one: ClaimOneRow[];
  readonly two: ClaimTwoRow[];
  readonly witness: ReverseRow | null;
}

function Claim({ isOk, label, lines, detail }: { readonly isOk: boolean; readonly label: string; readonly lines: string[]; readonly detail: string }) {
  const Icon = isOk ? CheckCircle2 : XCircle;
  const claimLines = map(lines, (l) => <MathTex key={l} tex={l} className="block overflow-x-auto" />);
  return (
    <li className={ptl.check({ ok: isOk })}>
      <Icon className={ptl.checkIcon({ ok: isOk })} />
      <span className="min-w-0 space-y-1">
        <span className="block font-semibold text-ink"><RichMathText text={label} /></span>
        {claimLines}
        <span className="block text-xs text-ink-soft"><RichMathText text={detail} /></span>
      </span>
    </li>
  );
}

/** The two claims of the problem, checked one member at a time, and whether f is injective. */
export function PtlReverseClaims({ config, names, one, two, witness }: PtlReverseClaimsProps) {
  const { fn: f, reverse: g } = names;
  const isOneOk = every(one, "isOk");
  const isTwoOk = every(two, "isOk");
  const oneLines = map(one, ({ x, y, back }) => `${g}(${f}(${x})) = ${g}(${y}) ${back ? `= ${back}` : "\\uparrow"}`);
  const twoLines = map(two, ({ isOk, y }) => (isOk ? `${f}(${g}(${y})) = ${y}` : `${g}(${y}) \\uparrow`));
  const oneDetail = isOneOk
    ? config.claim1Ok
    : join(map(filter(one, { isOk: false }), ({ x, y }) => fillSlots(config.claim1Break, { x, y })), " ");
  const twoDetail = isTwoOk
    ? config.claim2Ok
    : join(map(filter(two, { isOk: false }), ({ y, xs }) => fillSlots(config.claim2Break, { y, xs: join(xs, ", ") })), " ");
  const verdict = witness ? fillSlots(config.injectiveNo, { y: witness.y, xs: join(witness.xs, ", ") }) : config.injectiveYes;

  const vacuousNote = isEmpty(one) ? <p className={ptl.note()}><RichMathText text={config.vacuousNote} /></p> : null;
  const verdictClassName = ptl.verdict({ tone: witness ? "broken" : "total" });
  const verdictText = witness ? config.verdictNotInjective : config.verdictInjective;
  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{config.claimsLabel}</span>
      <ul className={ptl.checks()}>
        <Claim isOk={isOneOk} label={config.claim1Label} lines={oneLines} detail={oneDetail} />
        <Claim isOk={isTwoOk} label={config.claim2Label} lines={twoLines} detail={twoDetail} />
      </ul>
      {vacuousNote}
      <p className={verdictClassName}>
        <RichMathText text={verdict} />
      </p>
      <p className={ptl.note()}><RichMathText text={verdictText} /></p>
    </div>
  );
}
