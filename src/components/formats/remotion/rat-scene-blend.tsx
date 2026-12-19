"use client";

import React from "react";
import { join, map } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "@/components/formats/labs/inv-math";
import {
  DEPATI, LIGHT, LIGHT_TWIN, STRONG, THIRD, TURNED, WHOLE, differenceOf, productOf, sumOf, writeClass, writeNum, writeValue, type KerinciPair,
} from "@/components/assembly3d/sculpt-kerinci-example";
import { GlassSvg, HUE, Line, RAT_VIEW } from "./rat-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X = 40;
const rowY = (i: number) => 46 + i * 58;
const RES_X = 600;

/** Slots of one operation on r and s: both classes, their components, the result and its simplest value. */
function slots(r: KerinciPair, s: KerinciPair, res: KerinciPair) {
  return {
    r: writeClass(r),
    s: writeClass(s),
    a: writeNum(r.a),
    b: writeNum(r.b),
    c: writeNum(s.a),
    d: writeNum(s.b),
    res: writeClass(res),
    v: writeValue(res),
  };
}

/** One worked row, with the glass of its result and the value it reduces to. */
function Row({ i, text, res, value, show, tag }: { readonly i: number; readonly text: string; readonly res?: KerinciPair; readonly value?: string; readonly show: number; readonly tag?: string }) {
  const y = rowY(i);
  const resultGlass = res ? <GlassSvg x={RES_X + 40} y={y + 20} p={res} fill={show} scale={0.5} /> : null;
  const resultValue = value ? <Line x={RES_X + 76} y={y + 6} text={value} color={HUE.gold} size={19} anchor="start" /> : null;
  const resultTag = tag ? <Line x={RES_X + 150} y={y + 6} text={tag} color={HUE.teal} size={16} anchor="start" /> : null;
  return (
    <g opacity={show}>
      <Line x={X} y={y + 6} text={text} size={19} anchor="start" />
      {resultGlass}
      {resultValue}
      {resultTag}
    </g>
  );
}

/**
 * Babak 3: blending from any representative. The double tea [1, 2] + [1, 3] = [5, 6]; swap in the twin ⟨2, 4⟩
 * and the sum is [10, 12], the same class 5/6. [3, 2] × [2, 3] = [6, 6] = 1; Depati Ali's [5, 3] − [3, 2] =
 * [1, 6] is not negative, so [3, 2] ≤ [5, 3]; and each integer i is poured as [i, 1].
 */
export function BlendScene({ frame, t }: ActProps) {
  const sum = slots(LIGHT, THIRD, sumOf(LIGHT, THIRD));
  const swap = slots(LIGHT_TWIN, THIRD, sumOf(LIGHT_TWIN, THIRD));
  const product = slots(STRONG, TURNED, productOf(STRONG, TURNED));
  const order = slots(DEPATI, STRONG, differenceOf(DEPATI, STRONG));
  const whole = join(map(WHOLE, (i) => fill(t.embedItem, { i: writeNum(i) })), ",   ");
  const sameTag = grow(frame, 40, 46) > 0 ? t.sameTag : undefined;
  return (
    <svg viewBox={RAT_VIEW} style={FULL_SIZE}>
      <Row i={0} text={fill(t.sumRow, sum)} res={sumOf(LIGHT, THIRD)} value={fill(t.valueTag, sum)} show={grow(frame, 4, 16)} />
      <Row i={1} text={fill(t.sumRow, swap)} res={sumOf(LIGHT_TWIN, THIRD)} value={fill(t.valueTag, swap)} show={grow(frame, 26, 38)} tag={sameTag} />
      <Row i={2} text={fill(t.productRow, product)} res={productOf(STRONG, TURNED)} value={fill(t.valueTag, product)} show={grow(frame, 50, 62)} />
      <Row i={3} text={fill(t.orderRow, order)} show={grow(frame, 68, 80)} />
      <Row i={4} text={whole} show={grow(frame, 86, 98)} />
    </svg>
  );
}
