"use client";

import React from "react";
import { join, map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "@/components/formats/labs/inv-math";
import {
  DEPATI,
  LIGHT,
  LIGHT_TWIN,
  STRONG,
  THIRD,
  TURNED,
  WHOLE,
  differenceOf,
  productOf,
  sumOf,
  writeClass,
  writeNum,
  writeValue,
  type KerinciPair,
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

const ROW = {
  glass: { x: RES_X + 40, scale: 0.5 },
  valueText: { x: RES_X + 76, color: HUE.gold, size: 19, anchor: "start" },
  tagText: { x: RES_X + 150, color: HUE.teal, size: 16, anchor: "start" },
  rowText: { x: X, size: 19, anchor: "start" },
} as const;

/** One worked row, with the glass of its result and the value it reduces to. */
function Row({
  i,
  text,
  res,
  value,
  show,
  tag,
}: {
  readonly i: number;
  readonly text: string;
  readonly res?: KerinciPair;
  readonly value?: string;
  readonly show: number;
  readonly tag?: string;
}) {
  const y = rowY(i);
  const glassY = y + 20;
  const resultGlass = res ? <GlassSvg {...ROW.glass} y={glassY} p={res} fill={show} /> : null;
  const valueTextY = y + 6;
  const resultValue = value ? <Line {...ROW.valueText} y={valueTextY} text={value} /> : null;
  const tagTextY = y + 6;
  const resultTag = tag ? <Line {...ROW.tagText} y={tagTextY} text={tag} /> : null;
  const rowTextY = y + 6;
  return (
    <g opacity={show}>
      <Line {...ROW.rowText} y={rowTextY} text={text} />
      {resultGlass}
      {resultValue}
      {resultTag}
    </g>
  );
}

const BLEND_SCENE = {
  sumRow: { i: 0, res: sumOf(LIGHT, THIRD) },
  twinRow: { i: 1, res: sumOf(LIGHT_TWIN, THIRD) },
  productRow: { i: 2, res: productOf(STRONG, TURNED) },
  orderRow: { i: 3 },
  wholeRow: { i: 4 },
} as const;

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
  const whole = join(
    map(WHOLE, (i) => fill(t.embedItem, { i: writeNum(i) })),
    ",   ",
  );
  const sameTag = grow(frame, 40, 46) > 0 ? t.sameTag : undefined;
  const sumRowShow = grow(frame, 4, 16);
  const twinRowShow = grow(frame, 26, 38);
  const productRowShow = grow(frame, 50, 62);
  const orderRowShow = grow(frame, 68, 80);
  const wholeRowShow = grow(frame, 86, 98);
  return (
    <svg viewBox={RAT_VIEW} style={FULL_SIZE}>
      <Row {...BLEND_SCENE.sumRow} text={fill(t.sumRow, sum)} value={fill(t.valueTag, sum)} show={sumRowShow} />
      <Row {...BLEND_SCENE.twinRow} text={fill(t.sumRow, swap)} value={fill(t.valueTag, swap)} show={twinRowShow} tag={sameTag} />
      <Row {...BLEND_SCENE.productRow} text={fill(t.productRow, product)} value={fill(t.valueTag, product)} show={productRowShow} />
      <Row {...BLEND_SCENE.orderRow} text={fill(t.orderRow, order)} show={orderRowShow} />
      <Row {...BLEND_SCENE.wholeRow} text={whole} show={wholeRowShow} />
    </svg>
  );
}
