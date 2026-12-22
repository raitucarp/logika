"use client";

import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { HUE, Tag } from "./cauchy-scene-kit";
import { term } from "@/components/formats/labs/cauchy-sequence";
import { toNumber } from "@/components/formats/labs/cauchy-rational";
import { type ActionProps } from "./stage-kit";
import type { RenderSeriesRowInput } from "./cauchy-scene-same-types";
import * as Drawing from "@/components/ui/Drawing";

export const LAST = 6;

export const PLOT = { x0: 70, x1: 520, y0: 60, y1: 250, low: 0.95, high: 2.1 };

export const BARS = { x0: 600, x1: 840, y1: 250, height: 170 };

export const appear = (termIndex: number) => 8 + termIndex * 9;

const xOf = (termIndex: number) => PLOT.x0 + (termIndex * (PLOT.x1 - PLOT.x0)) / LAST;

const yOf = (termValue: number) =>
  PLOT.y1 - ((Math.min(termValue, PLOT.high) - PLOT.low) / (PLOT.high - PLOT.low)) * (PLOT.y1 - PLOT.y0);

/** The three tunings of the running example: Bapa Lodo f from below, Ita k from above, Om Dami g starting at 7. */
const SERIES = [
  { key: "f", sequence: { kind: "decimals" as const }, color: HUE.gold, name: "lodoName", deltaY: 0 },
  { key: "k", sequence: { kind: "decimalsAbove" as const }, color: HUE.teal, name: "itaName", deltaY: 0 },
  {
    key: "g",
    sequence: { kind: "decimalsShifted" as const, value: { numerator: 7, denominator: 1 } },
    color: HUE.coral,
    name: "damiName",
    deltaY: 9,
  },
];

export const SAME_SCENE = {
  overflowText: { y: PLOT.y0 + 2, size: 14, anchor: "start" },
  nameTag: { y: 22, size: 15, anchor: "start" },
  gapBar: { fill: HUE.teal, fillOpacity: 0.8 },
  gapNumber: { y: BARS.y1 + 22, textAnchor: "middle", fontSize: 14, fill: HUE.muted },
  rootLine: {
    x1: PLOT.x0 - 14,
    x2: PLOT.x1 + 14,
    y1: round(yOf(Math.SQRT2), 2),
    y2: round(yOf(Math.SQRT2), 2),
    stroke: HUE.gold,
    strokeOpacity: 0.45,
    strokeDasharray: "3 5",
  },
  differenceText: { x: (BARS.x0 + BARS.x1) / 2, y: 52, size: 15, color: HUE.teal },
  baseLine: { x1: BARS.x0 - 8, x2: BARS.x1 + 8, y1: BARS.y1, y2: BARS.y1, stroke: HUE.muted },
  classFrame: {
    x: PLOT.x0 - 4,
    y: 4,
    width: PLOT.x0 + 2 * 150 + 130,
    height: 36,
    rx: 18,
    fill: "none",
    stroke: HUE.gold,
    strokeWidth: 2,
  },
  classText: { x: 440, y: 306, size: 18, color: HUE.gold },
} as const;

/** The sequences, term by term, each in its own colour. */
export function SeriesRows({ frame, labels }: ActionProps) {
  const renderSeriesRow = ({ sequence, key, deltaY, color, name }: RenderSeriesRowInput, index: number) => {
    const renderTerm = (index: number) => {
      const termValue = toNumber(term(sequence, index));
      const on = grow(frame, appear(index), appear(index) + 4);
      const isOffscreen = termValue > PLOT.high;
      const dotRadius = key === "g" ? 4 : 6;
      const offscreenMarkPath = `M${round(xOf(index) + deltaY - 7, 2)} ${PLOT.y0 + 6} L${round(xOf(index) + deltaY + 7, 2)} ${PLOT.y0 + 6} L${round(xOf(index) + deltaY, 2)} ${PLOT.y0 - 6} Z`;
      const termDot = { cx: round(xOf(index) + deltaY, 2), cy: round(yOf(termValue), 2), r: dotRadius };
      const termMark = isOffscreen ? (
        <Drawing.Path d={offscreenMarkPath} fill={color} />
      ) : (
        <Drawing.Circle {...termDot} fill={color} />
      );
      const overflowTextX = xOf(index) + deltaY + 18;
      const overflowTag = isOffscreen ? (
        <Tag x={overflowTextX} {...SAME_SCENE.overflowText} text={String(termValue)} color={color} />
      ) : null;
      const termGroupOpacity = round(on, 2);
      return (
        <Drawing.Group key={index} opacity={termGroupOpacity}>
          {termMark}
          {overflowTag}
        </Drawing.Group>
      );
    };
    const terms = map(range(0, LAST + 1), renderTerm);
    const nameTag = { x: PLOT.x0 + 10 + index * 150, text: labels[name] ?? "" } as const;
    return (
      <Drawing.Group key={key}>
        <Tag {...nameTag} {...SAME_SCENE.nameTag} color={color} />
        {terms}
      </Drawing.Group>
    );
  };
  const seriesRows = map(SERIES, renderSeriesRow);
  return <>{seriesRows}</>;
}
