"use client";

import React from "react";
import { join, map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "@/components/formats/labs/inverse-math-text";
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
  writeNumber,
  writeValue,
  type KerinciPair,
} from "@/components/assembly3d/sculpt-kerinci-example";
import { GlassSvg, HUE, Line, RATIONAL_VIEW } from "./rational-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const X = 40;
const rowY = (index: number) => 46 + index * 58;
const RESULT_X = 600;

/** Slots of one operation on r and s: both classes, their components, the result and its simplest value. */
function slots(firstPair: KerinciPair, secondPair: KerinciPair, result: KerinciPair) {
  return {
    r: writeClass(firstPair),
    s: writeClass(secondPair),
    a: writeNumber(firstPair.numerator),
    b: writeNumber(firstPair.denominator),
    c: writeNumber(secondPair.numerator),
    d: writeNumber(secondPair.denominator),
    res: writeClass(result),
    v: writeValue(result),
  };
}

const ROW = {
  glass: { x: RESULT_X + 40, scale: 0.5 },
  valueText: { x: RESULT_X + 76, color: HUE.gold, size: 19, anchor: "start" },
  tagText: { x: RESULT_X + 150, color: HUE.teal, size: 16, anchor: "start" },
  rowText: { x: X, size: 19, anchor: "start" },
} as const;

interface RowProps {
  readonly index: number;
  readonly text: string;
  readonly result?: KerinciPair;
  readonly value?: string;
  readonly show: number;
  readonly tag?: string;
}

/** One worked row, with the glass of its result and the value it reduces to. */
function Row({ index, text, result, value, show, tag }: RowProps) {
  const y = rowY(index);
  const glassY = y + 20;
  const resultGlass = result ? <GlassSvg {...ROW.glass} y={glassY} pair={result} fill={show} /> : null;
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
  sumRow: { index: 0, result: sumOf(LIGHT, THIRD) },
  twinRow: { index: 1, result: sumOf(LIGHT_TWIN, THIRD) },
  productRow: { index: 2, result: productOf(STRONG, TURNED) },
  orderRow: { index: 3 },
  wholeRow: { index: 4 },
} as const;

/**
 * Babak 3: blending from any representative. The double tea [1, 2] + [1, 3] = [5, 6]; swap in the twin ⟨2, 4⟩
 * and the sum is [10, 12], the same class 5/6. [3, 2] × [2, 3] = [6, 6] = 1; Depati Ali's [5, 3] − [3, 2] =
 * [1, 6] is not negative, so [3, 2] ≤ [5, 3]; and each integer i is poured as [i, 1].
 */
export function BlendScene({ frame, labels }: ActionProps) {
  const sum = slots(LIGHT, THIRD, sumOf(LIGHT, THIRD));
  const swap = slots(LIGHT_TWIN, THIRD, sumOf(LIGHT_TWIN, THIRD));
  const product = slots(STRONG, TURNED, productOf(STRONG, TURNED));
  const order = slots(DEPATI, STRONG, differenceOf(DEPATI, STRONG));
  const fillInteger = (integer: number) => fill(labels.embedItem, { i: writeNumber(integer) });
  const whole = join(map(WHOLE, fillInteger), ",   ");
  const sameTag = grow(frame, 40, 46) > 0 ? labels.sameTag : undefined;
  const sumRowShow = grow(frame, 4, 16);
  const twinRowShow = grow(frame, 26, 38);
  const productRowShow = grow(frame, 50, 62);
  const orderRowShow = grow(frame, 68, 80);
  const wholeRowShow = grow(frame, 86, 98);
  return (
    <Drawing.Canvas viewBox={RATIONAL_VIEW} style={FULL_SIZE}>
      <Row
        {...BLEND_SCENE.sumRow}
        text={fill(labels.sumRow, sum)}
        value={fill(labels.valueTag, sum)}
        show={sumRowShow}
      />
      <Row
        {...BLEND_SCENE.twinRow}
        text={fill(labels.sumRow, swap)}
        value={fill(labels.valueTag, swap)}
        show={twinRowShow}
        tag={sameTag}
      />
      <Row
        {...BLEND_SCENE.productRow}
        text={fill(labels.productRow, product)}
        value={fill(labels.valueTag, product)}
        show={productRowShow}
      />
      <Row {...BLEND_SCENE.orderRow} text={fill(labels.orderRow, order)} show={orderRowShow} />
      <Row {...BLEND_SCENE.wholeRow} text={whole} show={wholeRowShow} />
    </Drawing.Canvas>
  );
}
