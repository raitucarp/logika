"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlBookConfig, PtlMember } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fillSlots, type BookReading } from "./ptl-book-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { ptl } from "./PartialLabs.styles";

const CHECK_CHECK_WORDS = { className: "space-y-0.5" } as const;

/** One test of the book with its live status; a failed one names every witness signal. */
function Check({ isOk, label, detail }: { readonly isOk: boolean; readonly label: string; readonly detail: string }) {
  const Icon = isOk ? CheckCircle2 : XCircle;
  return (
    <li className={ptl.check({ ok: isOk })}>
      <Icon className={ptl.checkIcon({ ok: isOk })} />
      <span {...CHECK_CHECK_WORDS}>
        <span className={LAB_LOOKS.name}>
          <RichMathText text={label} />
        </span>
        <span className={LAB_LOOKS.subtitle}>
          <RichMathText text={detail} />
        </span>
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
export function PtlBookChecks({
  config,
  reading,
  signals,
}: {
  readonly config: PtlBookConfig;
  readonly reading: BookReading;
  readonly signals: PtlMember[];
}) {
  const nameOf = (x: string) => find(signals, { id: x })?.name ?? x;
  const partialDetail = reading.isPartial
    ? config.partialOk
    : join(
        map(reading.clashes, ({ x, ys }) => fillSlots(config.partialBreak, { x, name: nameOf(x), ys: join(ys, ", ") })),
        " ",
      );
  const isAllLit = reading.dark.length === 0;
  const totalDetail = isAllLit ? config.totalOk : fillSlots(config.totalBreak, { xs: join(reading.dark, ", ") });
  const tone = toneOf(reading);
  const verdict = { total: config.verdictTotal, partial: config.verdictPartial, broken: config.verdictBroken }[tone];

  return (
    <LabelledRow className={LAB_STACKS.regular} label={config.checksLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <ul className={ptl.checks()}>
        <Check isOk={reading.isPartial} label={config.partialLabel} detail={partialDetail} />
        <Check isOk={isAllLit} label={config.totalLabel} detail={totalDetail} />
      </ul>
      <RichLine className={ptl.verdict({ tone })} text={verdict} />
    </LabelledRow>
  );
}
