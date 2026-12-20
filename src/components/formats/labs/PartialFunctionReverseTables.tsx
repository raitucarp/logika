"use client";

import React from "react";
import { find, isEmpty, join, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { PartialFunctionReverseConfiguration, PartialFunctionSignal } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { fillSlots, valueOf } from "./partial-function-book-math";
import type { ReverseRow } from "./partial-function-reverse-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { partialFunction } from "./PartialLabs.styles";
import type {
  PartialFunctionReverseTablesProps,
  ReplyRowProps,
  SignalButtonProps,
} from "./partial-function-reverse-tables-types";

const reasonOf = (
  { reverseNone, reverseUnique, reverseMany }: PartialFunctionReverseConfiguration,
  { signals, y, reverseSignal }: ReverseRow
) => {
  const whenZero = () => fillSlots(reverseNone, { y });
  const whenOne = () => fillSlots(reverseUnique, { y, x: reverseSignal ?? "" });
  const otherwiseReachedByMany = () => fillSlots(reverseMany, { y, xs: join(signals, ", ") });
  return match(size(signals)).with(0, whenZero).with(1, whenOne).otherwise(otherwiseReachedByMany);
};

const whenUnique = () => "answered" as const;
const whenUnreached = () => "idle" as const;
const otherwiseFlicker = () => "flicker" as const;

const chipTone = ({ reverseSignal, signals }: ReverseRow) =>
  match({ isUnique: reverseSignal !== null, isUnreached: isEmpty(signals) })
    .with({ isUnique: true }, whenUnique)
    .with({ isUnreached: true }, whenUnreached)
    .otherwise(otherwiseFlicker);

const PARTIAL_FUNCTION_REVERSE_TABLES = {
  signalButton: {
    type: BUTTON_TYPE,
    className: lab.toggle({ outlined: true, className: "flex items-center justify-between gap-2 text-left" }),
  },
  signal: { className: "flex items-center" },
  replyName: { className: "text-xs text-ink-muted" },
  signalGrid: { className: "grid grid-cols-1 gap-1.5" },
} as const;

/** One reply, and the signal the reversed book gives for it. */
function ReplyRow({ row, reverseName, configuration }: ReplyRowProps) {
  const reverseTex = row.reverseSignal
    ? `${reverseName}(${row.y}) = ${row.reverseSignal}`
    : `${reverseName}(${row.y}) \\uparrow`;
  return (
    <li className={partialFunction.chip({ tone: chipTone(row) })}>
      <MathTex tex={reverseTex} />
      <span className={LAB_LOOKS.subtitle}>
        <RichMathText text={reasonOf(configuration, row)} />
      </span>
    </li>
  );
}

/** One signal and its reply. */
function SignalButton({ entries, id, onCycle, color, functionName, replies, configuration, name }: SignalButtonProps) {
  const y = valueOf(entries, id);
  const cycleSignal = () => onCycle(id);
  const swatchStyle: React.CSSProperties = { backgroundColor: color };
  const signalTex = y ? `${functionName}(${id}) = ${y}` : `${functionName}(${id}) \\uparrow`;
  const replyName = y ? find(replies, { id: y })?.name : configuration.darkLabel;
  return (
    <button {...PARTIAL_FUNCTION_REVERSE_TABLES.signalButton} onClick={cycleSignal} title={name}>
      <span {...PARTIAL_FUNCTION_REVERSE_TABLES.signal}>
        <span className={partialFunction.swatch()} style={swatchStyle} />
        <MathTex tex={signalTex} />
      </span>
      <span {...PARTIAL_FUNCTION_REVERSE_TABLES.replyName}>{replyName}</span>
    </button>
  );
}

/** Left: f, one button per signal that cycles its reply. Right: g read backwards, one line per reply. */
export function PartialFunctionReverseTables({
  configuration,
  signals,
  replies,
  names,
  entries,
  rows,
  onCycle,
}: PartialFunctionReverseTablesProps) {
  const { functionLetter, reverse: reverseName } = names;
  const renderSignalButton = ({ id, color, name }: PartialFunctionSignal) => (
    <SignalButton
      key={id}
      entries={entries}
      id={id}
      onCycle={onCycle}
      color={color}
      functionName={functionLetter}
      replies={replies}
      configuration={configuration}
      name={name}
    />
  );
  const signalButtons = map(signals, renderSignalButton);
  const renderReverseRow = (row: ReverseRow) => (
    <ReplyRow key={row.y} row={row} reverseName={reverseName} configuration={configuration} />
  );
  const reverseRows = map(rows, renderReverseRow);
  return (
    <div className={partialFunction.pair()}>
      <div className={partialFunction.frame()}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={configuration.forwardLabel} />
        </span>
        <div {...PARTIAL_FUNCTION_REVERSE_TABLES.signalGrid}>{signalButtons}</div>
      </div>
      <div className={partialFunction.frame()}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={configuration.reverseLabel} />
        </span>
        <ul className={LAB_STACKS.close}>{reverseRows}</ul>
      </div>
    </div>
  );
}
