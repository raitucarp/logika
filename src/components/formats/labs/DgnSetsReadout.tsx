"use client";

import React from "react";
import { filter, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { DgnSetsConfig, DgnSetsMode } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { memberOf, outSet, outValues, valueOf } from "./dgn-math";
import { fillSlots } from "./enm-math";
import { dgn } from "./DiagonalLabs.styles";

interface DgnSetsReadoutProps {
  readonly config: DgnSetsConfig;
  readonly mode: DgnSetsMode;
  readonly hasValues: boolean;
  readonly asked: number;
  readonly picked: number | null;
}

/** Slots about row number k: its label, the new row's name, and (functions) its value at k and that value plus one. */
function rowSlots(mode: DgnSetsMode, k: number) {
  const row = mode.rows[k - mode.start];
  return row ? { row, slots: { k, n: k, row: row.label, set: row.tex, out: mode.outLabel, v: valueOf(row, k), w: valueOf(row, k) + 1 } } : null;
}

/** The question just asked: "is n in Z_n?" or "what is f_n(n)?". */
function lastStep(mode: DgnSetsMode, hasValues: boolean, asked: number) {
  const n = mode.start + asked - 1;
  const at = rowSlots(mode, n);
  if (!at) return "";
  const template = match({ hasValues, isMember: memberOf(at.row, n) })
    .with({ hasValues: true }, () => mode.valueStep)
    .with({ isMember: true }, () => mode.inStep)
    .otherwise(() => mode.outStep);
  return fillSlots(template ?? "", at.slots);
}

function builtList(config: DgnSetsConfig, mode: DgnSetsMode, hasValues: boolean, asked: number) {
  const items = hasValues
    ? map(outValues(mode.rows, mode.start, asked), ({ n, w }) => fillSlots(mode.listItem, { n, w }))
    : map(filter(outSet(mode.rows, mode.start, asked), "isInside"), ({ n }) => fillSlots(mode.listItem, { n }));
  return isEmpty(items) ? config.emptyList : join(items, ", ");
}

/** Why the new row is not row k: they part at k. */
function differ(mode: DgnSetsMode, hasValues: boolean, k: number) {
  const at = rowSlots(mode, k);
  if (!at) return "";
  const template = match({ hasValues, isMember: memberOf(at.row, k) })
    .with({ hasValues: true }, () => mode.differValue)
    .with({ isMember: true }, () => mode.differIn)
    .otherwise(() => mode.differOut);
  return fillSlots(template ?? "", at.slots);
}

export function DgnSetsReadout({ config, mode, hasValues, asked, picked }: DgnSetsReadoutProps) {
  const isShown = picked !== null && picked - mode.start < asked;
  const step = asked === 0 ? config.idleStep : lastStep(mode, hasValues, asked);
  const askedClassName = dgn.step({ tone: asked === 0 ? "idle" : "beat" });
  const resultLine = asked > 0 ? (
    <p className={dgn.step({ tone: "done" })}>
      <RichMathText text={fillSlots(mode.resultLine, { list: builtList(config, mode, hasValues, asked) })} />
    </p>
  ) : null;
  const differBody = isShown ? (
    <p className={dgn.step({ tone: "differ" })}><RichMathText text={differ(mode, hasValues, picked)} /></p>
  ) : (
    <p className={dgn.step()}><RichMathText text={config.pickHint} /></p>
  );
  return (
    <div className={dgn.steps()}>
      <p className={dgn.note()}><RichMathText text={mode.intro} /></p>
      <p className={askedClassName}><RichMathText text={step} /></p>
      {resultLine}
      {differBody}
    </div>
  );
}
