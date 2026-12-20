"use client";

import React from "react";
import { map } from "lodash-es";
import type { RatLatticeConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { factor, simplest, writeNum } from "./rat-math";
import type { RatWriters } from "./rat-text";
import type { RatLattice } from "./use-rat-lattice";
import { rat } from "./RationalsLabs.styles";

const RAT_LATTICE_READOUT = {
  warnStep: { className: rat.step({ tone: "warn" }) },
  member: { className: rat.chip({ tone: "gold" }) },
  goldStep: { className: rat.step({ tone: "gold" }) },
  simplestNote: { className: "mt-1 block" },
  membersLabel: { className: rat.label({ className: "mt-2" }) },
  memberChips: { className: rat.chips({ className: "mt-1" }) },
} as const;

/** What the pegboard says: the picked pair and its class, its simplest member, and the cross check of two picks. */
export function RatLatticeReadout({
  config,
  lattice,
  w,
}: {
  readonly config: RatLatticeConfig;
  readonly lattice: RatLattice;
  readonly w: RatWriters;
}) {
  const { first, second, firstClass, isSame, forbidden } = lattice;
  const cross =
    first && second
      ? {
          p: w.pair(first),
          q: w.pair(second),
          a: factor(first.a),
          b: factor(first.b),
          c: factor(second.a),
          d: factor(second.b),
          ad: writeNum(first.a * second.b),
          bc: writeNum(first.b * second.a),
        }
      : null;

  const forbiddenNote =
    forbidden !== null ? (
      <RichLine className={RAT_LATTICE_READOUT.warnStep.className} text={fill(config.forbiddenLine, { a: writeNum(forbidden) })} />
    ) : null;
  const idleNote = !first && forbidden === null ? <RichLine className={rat.step()} text={config.idleLine} /> : null;
  const firstChips = map(firstClass, (p) => {
    const memberKey = `${p.a},${p.b}`;
    return (
      <span key={memberKey} {...RAT_LATTICE_READOUT.member}>
        {w.stagePair(p)}
      </span>
    );
  });
  const firstBox = first ? (
    <div {...RAT_LATTICE_READOUT.goldStep}>
      <RichMathText text={fill(config.firstLine, { pair: w.pair(first), frac: w.frac(first), count: firstClass.length })} />
      <span {...RAT_LATTICE_READOUT.simplestNote}>
        <RichMathText text={fill(config.simplestLine, { cls: w.cls(simplest(first)) })} />
      </span>
      <span {...RAT_LATTICE_READOUT.membersLabel}>{config.membersLabel}</span>
      <span {...RAT_LATTICE_READOUT.memberChips}>{firstChips}</span>
    </div>
  ) : null;
  const secondHint = first && !second ? <RichLine className={rat.step()} text={config.secondHint} /> : null;
  const crossClassName = rat.step({ tone: isSame ? "ok" : "warn" });
  const crossLine = isSame ? config.sameLine : config.diffLine;
  const crossNote = cross ? <RichLine className={crossClassName} text={fill(crossLine, cross)} /> : null;
  const transitiveNote = isSame ? <RichLine className={rat.note()} text={config.transitiveNote} /> : null;
  return (
    <div className={rat.panel()}>
      {forbiddenNote}
      {idleNote}
      {firstBox}
      {secondHint}
      {crossNote}
      {transitiveNote}
    </div>
  );
}
