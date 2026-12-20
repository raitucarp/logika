"use client";

import React from "react";
import { concat, isEmpty, map, size, slice, takeRight } from "lodash-es";
import type { ZigLookupConfig } from "@/data/schema/zigzag-lab";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { fillSlots, legsBefore, legsTo, legsTotal, zigCode, zigPan, type DiagonalLeg, type Pan } from "./zig-math";
import { zig } from "./ZigzagLabs.styles";

/** Long walks show their first and last diagonals only. */
const SHOWN = 10;
const shorten = (legs: DiagonalLeg[]): (DiagonalLeg | null)[] =>
  size(legs) <= SHOWN ? legs : concat<DiagonalLeg | null>(slice(legs, 0, 4), [null], takeRight(legs, 3));

function Legs({ legs, template }: { readonly legs: DiagonalLeg[]; readonly template: string }) {
  const legChips = map(shorten(legs), (leg, i) => {
    const legKey = leg ? leg.d : `gap${i}`;
    const legText = leg ? fillSlots(template, { ...leg }) : "…";
    return (
      <span key={legKey} className={zig.leg()}>
        {legText}
      </span>
    );
  });
  return <div className={zig.legs()}>{legChips}</div>;
}

/** Pan → number: count the whole diagonals before the pan's own, then step down its diagonal. */
export function ZigPanWalk({ config, pan }: { readonly config: ZigLookupConfig; readonly pan: Pan }) {
  const legs = legsBefore(pan);
  const d = pan.n + pan.m;
  const k = zigCode(pan);
  const slots = { ...pan, d, last: d - 1, k, total: legsTotal(legs) };
  const beforeText = isEmpty(legs) ? config.noneBefore : fillSlots(config.beforeTemplate, slots);
  return (
    <div className={zig.panel()}>
      <RichLine text={fillSlots(config.diagonalTemplate, slots)} />
      <Legs legs={legs} template={config.legTemplate} />
      <RichLine text={beforeText} />
      <RichLine text={fillSlots(config.insideTemplate, slots)} />
      <FormulaBox className={zig.formula()} tex={fillSlots(config.codeTex, slots)} />
    </div>
  );
}

/** Number → pan: take whole diagonals off k while it still has enough, and what is left says how far down the next diagonal to go. */
export function ZigNumberWalk({ config, k }: { readonly config: ZigLookupConfig; readonly k: number }) {
  const legs = legsTo(k);
  const pan = zigPan(k);
  const total = legsTotal(legs);
  const slots = { ...pan, k, total, rest: k - total, d: pan.n + pan.m };
  return (
    <div className={zig.panel()}>
      <RichLine text={fillSlots(config.numberIntro, slots)} />
      <Legs legs={legs} template={config.legTemplate} />
      <RichLine text={fillSlots(config.remainderTemplate, slots)} />
      <FormulaBox className={zig.formula()} tex={fillSlots(config.panTex, slots)} />
    </div>
  );
}
