"use client";

import React from "react";
import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PartialFunctionBookConfiguration, PartialFunctionMember } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fillSlots, type BookReading } from "./partial-function-book-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { partialFunction } from "./PartialLabs.styles";
import type { SignalRow } from "./partial-function-book-math";

const CHECK_CHECK_WORDS = { className: "space-y-0.5" } as const;

interface CheckProps {
  readonly isOk: boolean;
  readonly label: string;
  readonly detail: string;
}

/** One test of the book with its live status; a failed one names every witness signal. */
function Check({ isOk, label, detail }: CheckProps) {
  const Icon = isOk ? PiCheckCircleBold : PiXCircleBold;
  return (
    <li className={partialFunction.check({ ok: isOk })}>
      <Icon className={partialFunction.checkIcon({ ok: isOk })} />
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

const whenTotal = () => "total" as const;
const whenPartial = () => "partial" as const;
const otherwiseBroken = () => "broken" as const;

export const toneOf = (reading: BookReading): BookTone =>
  match(reading).with({ isTotal: true }, whenTotal).with({ isPartial: true }, whenPartial).otherwise(otherwiseBroken);

interface PartialFunctionBookChecksProps {
  readonly configuration: PartialFunctionBookConfiguration;
  readonly reading: BookReading;
  readonly signals: PartialFunctionMember[];
}

/** "At most one reply per signal" (a partial function) and "a reply for every signal" (total), then the verdict. */
export function PartialFunctionBookChecks({ configuration, reading, signals }: PartialFunctionBookChecksProps) {
  const nameOf = (x: string) => find(signals, { id: x })?.name ?? x;
  const fillSlotsClash = ({ x, replies }: SignalRow) =>
    fillSlots(configuration.partialBreak, { x, name: nameOf(x), ys: join(replies, ", ") });
  const partialDetail = reading.isPartial ? configuration.partialOk : join(map(reading.clashes, fillSlotsClash), " ");
  const isAllLit = reading.dark.length === 0;
  const totalDetail = isAllLit
    ? configuration.totalOk
    : fillSlots(configuration.totalBreak, { xs: join(reading.dark, ", ") });
  const tone = toneOf(reading);
  const verdict = {
    total: configuration.verdictTotal,
    partial: configuration.verdictPartial,
    broken: configuration.verdictBroken,
  }[tone];

  return (
    <LabelledRow
      className={LAB_STACKS.regular}
      label={configuration.checksLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <ul className={partialFunction.checks()}>
        <Check isOk={reading.isPartial} label={configuration.partialLabel} detail={partialDetail} />
        <Check isOk={isAllLit} label={configuration.totalLabel} detail={totalDetail} />
      </ul>
      <RichLine className={partialFunction.verdict({ tone })} text={verdict} />
    </LabelledRow>
  );
}
