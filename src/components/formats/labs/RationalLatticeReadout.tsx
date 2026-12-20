"use client";

import React from "react";
import { map } from "lodash-es";
import type { RationalLatticeConfiguration } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { factor, simplest, writeNumber } from "./rational-math";
import type { RationalWriters } from "./rational-text";
import type { RationalLattice } from "./use-rational-lattice";
import { rational } from "./RationalsLabs.styles";
import type { RationalPair } from "./rational-math";

const RATIONAL_LATTICE_READOUT = {
  warnStep: { className: rational.step({ tone: "warn" }) },
  member: { className: rational.chip({ tone: "gold" }) },
  goldStep: { className: rational.step({ tone: "gold" }) },
  simplestNote: { className: "mt-1 block" },
  membersLabel: { className: rational.label({ className: "mt-2" }) },
  memberChips: { className: rational.chips({ className: "mt-1" }) },
} as const;

interface RationalLatticeReadoutProps {
  readonly configuration: RationalLatticeConfiguration;
  readonly lattice: RationalLattice;
  readonly writers: RationalWriters;
}

/** What the pegboard says: the picked pair and its class, its simplest member, and the cross check of two picks. */
export function RationalLatticeReadout({ configuration, lattice, writers }: RationalLatticeReadoutProps) {
  const { first, second, firstClass, isSame, forbidden } = lattice;
  const cross =
    first && second
      ? {
          p: writers.pair(first),
          q: writers.pair(second),
          a: factor(first.numerator),
          b: factor(first.denominator),
          c: factor(second.numerator),
          d: factor(second.denominator),
          ad: writeNumber(first.numerator * second.denominator),
          bc: writeNumber(first.denominator * second.numerator),
        }
      : null;

  const forbiddenNote =
    forbidden !== null ? (
      <RichLine
        className={RATIONAL_LATTICE_READOUT.warnStep.className}
        text={fill(configuration.forbiddenLine, { a: writeNumber(forbidden) })}
      />
    ) : null;
  const idleNote =
    !first && forbidden === null ? <RichLine className={rational.step()} text={configuration.idleLine} /> : null;
  const renderFirstChip = (pair: RationalPair) => {
    const memberKey = `${pair.numerator},${pair.denominator}`;
    return (
      <span key={memberKey} {...RATIONAL_LATTICE_READOUT.member}>
        {writers.stagePair(pair)}
      </span>
    );
  };
  const firstChips = map(firstClass, renderFirstChip);
  const firstBox = first ? (
    <div {...RATIONAL_LATTICE_READOUT.goldStep}>
      <RichMathText
        text={fill(configuration.firstLine, {
          pair: writers.pair(first),
          frac: writers.fraction(first),
          count: firstClass.length,
        })}
      />
      <span {...RATIONAL_LATTICE_READOUT.simplestNote}>
        <RichMathText text={fill(configuration.simplestLine, { cls: writers.classText(simplest(first)) })} />
      </span>
      <span {...RATIONAL_LATTICE_READOUT.membersLabel}>{configuration.membersLabel}</span>
      <span {...RATIONAL_LATTICE_READOUT.memberChips}>{firstChips}</span>
    </div>
  ) : null;
  const secondHint = first && !second ? <RichLine className={rational.step()} text={configuration.secondHint} /> : null;
  const crossClassName = rational.step({ tone: isSame ? "ok" : "warn" });
  const crossLine = isSame ? configuration.sameLine : configuration.differentLine;
  const crossNote = cross ? <RichLine className={crossClassName} text={fill(crossLine, cross)} /> : null;
  const transitiveNote = isSame ? <RichLine className={rational.note()} text={configuration.transitiveNote} /> : null;
  return (
    <div className={rational.panel()}>
      {forbiddenNote}
      {idleNote}
      {firstBox}
      {secondHint}
      {crossNote}
      {transitiveNote}
    </div>
  );
}
