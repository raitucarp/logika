"use client";

import React from "react";
import { map } from "lodash-es";
import type { RatLatticeConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { factor, simplest, writeNum } from "./rat-math";
import type { RatWriters } from "./rat-text";
import type { RatLattice } from "./use-rat-lattice";
import { rat } from "./RationalsLabs.styles";

/** What the pegboard says: the picked pair and its class, its simplest member, and the cross check of two picks. */
export function RatLatticeReadout({ config, lattice, w }: { readonly config: RatLatticeConfig; readonly lattice: RatLattice; readonly w: RatWriters }) {
  const { first, second, firstClass, isSame, forbidden } = lattice;
  const cross = first && second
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

  const forbiddenNote = forbidden !== null ? <p className={rat.step({ tone: "warn" })}><RichMathText text={fill(config.forbiddenLine, { a: writeNum(forbidden) })} /></p> : null;
  const idleNote = !first && forbidden === null ? <p className={rat.step()}><RichMathText text={config.idleLine} /></p> : null;
  const firstChips = map(firstClass, (p) => (
    <span key={`${p.a},${p.b}`} className={rat.chip({ tone: "gold" })}>{w.stagePair(p)}</span>
  ));
  const firstBox = first ? (
    <div className={rat.step({ tone: "gold" })}>
      <RichMathText text={fill(config.firstLine, { pair: w.pair(first), frac: w.frac(first), count: firstClass.length })} />
      <span className="mt-1 block"><RichMathText text={fill(config.simplestLine, { cls: w.cls(simplest(first)) })} /></span>
      <span className={rat.label({ className: "mt-2" })}>{config.membersLabel}</span>
      <span className={rat.chips({ className: "mt-1" })}>
        {firstChips}
      </span>
    </div>
  ) : null;
  const secondHint = first && !second ? <p className={rat.step()}><RichMathText text={config.secondHint} /></p> : null;
  const crossClassName = rat.step({ tone: isSame ? "ok" : "warn" });
  const crossLine = isSame ? config.sameLine : config.diffLine;
  const crossNote = cross ? (
    <p className={crossClassName}>
      <RichMathText text={fill(crossLine, cross)} />
    </p>
  ) : null;
  const transitiveNote = isSame ? <p className={rat.note()}><RichMathText text={config.transitiveNote} /></p> : null;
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
