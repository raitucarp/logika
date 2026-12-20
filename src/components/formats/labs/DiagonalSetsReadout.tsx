"use client";

import React from "react";
import { constant, filter, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagonalSetsConfiguration, DiagonalSetsMode } from "@/data/schema/diagonal-lab";
import { RichLine } from "./RichLine";
import { memberOf, outSet, outValues, valueOf } from "./diagonal-math";
import { fillSlots } from "./enumeration-math";
import { diagonal } from "./DiagonalLabs.styles";

interface WriteValueEntryInput {
  number: number;
  width: number;
}

interface WriteMemberEntryInput {
  number: number;
}

interface DiagonalSetsReadoutProps {
  readonly configuration: DiagonalSetsConfiguration;
  readonly mode: DiagonalSetsMode;
  readonly hasValues: boolean;
  readonly asked: number;
  readonly picked: number | null;
}

/** Slots about row number k: its label, the new row's name, and (functions) its value at k and that value plus one. */
function rowSlots(mode: DiagonalSetsMode, rowNumber: number) {
  const row = mode.rows[rowNumber - mode.start];
  return row
    ? {
        row,
        slots: {
          k: rowNumber,
          n: rowNumber,
          row: row.label,
          set: row.tex,
          out: mode.outLabel,
          v: valueOf(row, rowNumber),
          w: valueOf(row, rowNumber) + 1,
        },
      }
    : null;
}

/** The question just asked: "is n in Z_n?" or "what is f_n(n)?". */
function lastStep(mode: DiagonalSetsMode, hasValues: boolean, asked: number) {
  const rowNumber = mode.start + asked - 1;
  const at = rowSlots(mode, rowNumber);
  if (!at) return "";
  const template = match({ hasValues, isMember: memberOf(at.row, rowNumber) })
    .with({ hasValues: true }, constant(mode.valueStep))
    .with({ isMember: true }, constant(mode.inStep))
    .otherwise(constant(mode.outStep));
  return fillSlots(template ?? "", at.slots);
}

function builtList(
  configuration: DiagonalSetsConfiguration,
  mode: DiagonalSetsMode,
  hasValues: boolean,
  asked: number
) {
  const writeValueEntry = ({ number, width }: WriteValueEntryInput) =>
    fillSlots(mode.listItem, { n: number, w: width });
  const writeMemberEntry = ({ number }: WriteMemberEntryInput) => fillSlots(mode.listItem, { n: number });
  const items = hasValues
    ? map(outValues(mode.rows, mode.start, asked), writeValueEntry)
    : map(filter(outSet(mode.rows, mode.start, asked), "isInside"), writeMemberEntry);
  return isEmpty(items) ? configuration.emptyList : join(items, ", ");
}

/** Why the new row is not row k: they part at k. */
function differ(mode: DiagonalSetsMode, hasValues: boolean, rowNumber: number) {
  const at = rowSlots(mode, rowNumber);
  if (!at) return "";
  const template = match({ hasValues, isMember: memberOf(at.row, rowNumber) })
    .with({ hasValues: true }, constant(mode.differValue))
    .with({ isMember: true }, constant(mode.differIn))
    .otherwise(constant(mode.differOut));
  return fillSlots(template ?? "", at.slots);
}

const DIAGONAL_SETS_READOUT = {
  doneStep: { className: diagonal.step({ tone: "done" }) },
  differStep: { className: diagonal.step({ tone: "differ" }) },
} as const;

export function DiagonalSetsReadout({ configuration, mode, hasValues, asked, picked }: DiagonalSetsReadoutProps) {
  const isShown = picked !== null && picked - mode.start < asked;
  const step = asked === 0 ? configuration.idleStep : lastStep(mode, hasValues, asked);
  const askedClassName = diagonal.step({ tone: asked === 0 ? "idle" : "beat" });
  const resultLine =
    asked > 0 ? (
      <RichLine
        className={DIAGONAL_SETS_READOUT.doneStep.className}
        text={fillSlots(mode.resultLine, { list: builtList(configuration, mode, hasValues, asked) })}
      />
    ) : null;
  const differBody = isShown ? (
    <RichLine className={DIAGONAL_SETS_READOUT.differStep.className} text={differ(mode, hasValues, picked)} />
  ) : (
    <RichLine className={diagonal.step()} text={configuration.pickHint} />
  );
  return (
    <div className={diagonal.steps()}>
      <RichLine className={diagonal.note()} text={mode.intro} />
      <RichLine className={askedClassName} text={step} />
      {resultLine}
      {differBody}
    </div>
  );
}
