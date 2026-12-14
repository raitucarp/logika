"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlBookConfig, PtlMember } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { fillSlots, type BookReading } from "./ptl-book-math";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

/** One test of the book with its live status; a failed one names every witness signal. */
function Check({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  const Icon = ok ? CheckCircle2 : XCircle;
  return (
    <li className={ptl.check({ ok })}>
      <Icon className={ptl.checkIcon({ ok })} />
      <span className="space-y-0.5">
        <span className="block font-semibold text-ink"><RichMathText text={label} /></span>
        <span className="block text-xs text-ink-soft"><RichMathText text={detail} /></span>
      </span>
    </li>
  );
}

export type BookTone = "total" | "partial" | "broken";

export const toneOf = (reading: BookReading): BookTone =>
  match(reading)
    .with({ isTotal: true }, () => "total" as const)
    .with({ isPartial: true }, () => "partial" as const)
    .otherwise(() => "broken" as const);

/** "At most one reply per signal" (a partial function) and "a reply for every signal" (total), then the verdict. */
export function PtlBookChecks({ config, reading, signals }: { config: PtlBookConfig; reading: BookReading; signals: PtlMember[] }) {
  const nameOf = (x: string) => find(signals, { id: x })?.name ?? x;
  const partialDetail = reading.isPartial
    ? config.partialOk
    : join(map(reading.clashes, (c) => fillSlots(config.partialBreak, { x: c.x, name: nameOf(c.x), ys: join(c.ys, ", ") })), " ");
  const allLit = reading.dark.length === 0;
  const totalDetail = allLit ? config.totalOk : fillSlots(config.totalBreak, { xs: join(reading.dark, ", ") });
  const tone = toneOf(reading);
  const verdict = { total: config.verdictTotal, partial: config.verdictPartial, broken: config.verdictBroken }[tone];

  return (
    <div className="space-y-2">
      <span className={lab.label({ size: "xs", caps: true })}>{config.checksLabel}</span>
      <ul className={ptl.checks()}>
        <Check ok={reading.isPartial} label={config.partialLabel} detail={partialDetail} />
        <Check ok={allLit} label={config.totalLabel} detail={totalDetail} />
      </ul>
      <p className={ptl.verdict({ tone })}>
        <RichMathText text={verdict} />
      </p>
    </div>
  );
}
