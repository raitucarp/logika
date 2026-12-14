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

interface ClaimOneRow { x: string; y: string; back: string | null; ok: boolean }
interface ClaimTwoRow { y: string; xs: string[]; ok: boolean }

interface PtlReverseClaimsProps {
  config: PtlReverseConfig;
  names: PtlNames;
  one: ClaimOneRow[];
  two: ClaimTwoRow[];
  witness: ReverseRow | null;
}

function Claim({ ok, label, lines, detail }: { ok: boolean; label: string; lines: string[]; detail: string }) {
  const Icon = ok ? CheckCircle2 : XCircle;
  return (
    <li className={ptl.check({ ok })}>
      <Icon className={ptl.checkIcon({ ok })} />
      <span className="min-w-0 space-y-1">
        <span className="block font-semibold text-ink"><RichMathText text={label} /></span>
        {map(lines, (l) => <MathTex key={l} tex={l} className="block overflow-x-auto" />)}
        <span className="block text-xs text-ink-soft"><RichMathText text={detail} /></span>
      </span>
    </li>
  );
}

/** The two claims of the problem, checked one member at a time, and whether f is injective. */
export function PtlReverseClaims({ config, names, one, two, witness }: PtlReverseClaimsProps) {
  const { fn: f, reverse: g } = names;
  const oneOk = every(one, "ok");
  const twoOk = every(two, "ok");
  const oneLines = map(one, (c) => `${g}(${f}(${c.x})) = ${g}(${c.y}) ${c.back ? `= ${c.back}` : "\\uparrow"}`);
  const twoLines = map(two, (c) => (c.ok ? `${f}(${g}(${c.y})) = ${c.y}` : `${g}(${c.y}) \\uparrow`));
  const oneDetail = oneOk
    ? config.claim1Ok
    : join(map(filter(one, { ok: false }), (c) => fillSlots(config.claim1Break, { x: c.x, y: c.y })), " ");
  const twoDetail = twoOk
    ? config.claim2Ok
    : join(map(filter(two, { ok: false }), (c) => fillSlots(config.claim2Break, { y: c.y, xs: join(c.xs, ", ") })), " ");
  const verdict = witness ? fillSlots(config.injectiveNo, { y: witness.y, xs: join(witness.xs, ", ") }) : config.injectiveYes;

  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{config.claimsLabel}</span>
      <ul className={ptl.checks()}>
        <Claim ok={oneOk} label={config.claim1Label} lines={oneLines} detail={oneDetail} />
        <Claim ok={twoOk} label={config.claim2Label} lines={twoLines} detail={twoDetail} />
      </ul>
      {isEmpty(one) && <p className={ptl.note()}><RichMathText text={config.vacuousNote} /></p>}
      <p className={ptl.verdict({ tone: witness ? "broken" : "total" })}>
        <RichMathText text={verdict} />
      </p>
      <p className={ptl.note()}><RichMathText text={witness ? config.verdictNotInjective : config.verdictInjective} /></p>
    </div>
  );
}
