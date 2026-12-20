"use client";

import { clamp, map, round } from "lodash-es";
import type { AxisLineProps, EpsilonBandProps, PairMarkProps, SeriesLineProps } from "./cauchy-chart-types";

export const PAD = { left: 64, right: 16, top: 28, bottom: 30 };

const INK = "var(--ink-secondary)";

export const roundToHundredth = (number: number) => round(number, 2);

/** A tick value written with enough places for the span shown, with a true minus sign. */
export function tickText(tickValue: number, span: number, mark: string) {
  const places = clamp(Math.ceil(-Math.log10(Math.max(span, 1e-12))) + 1, 0, 9);
  const digits = Math.abs(tickValue).toFixed(places).replace(".", mark);
  return tickValue < -0.5 * 10 ** -places ? `−${digits}` : digits;
}

export const CAUCHY_CHART = {
  gridLine: { x1: PAD.left, stroke: INK, strokeOpacity: 0.15 },
  tickLabel: { x: PAD.left - 6, textAnchor: "end", dominantBaseline: "middle", fontSize: 12, fill: INK },
  zeroAxis: { x1: PAD.left, stroke: INK, strokeOpacity: 0.5 },
  epsilonBand: { fillOpacity: 0.2, strokeDasharray: "5 3" },
  probeColumn: { y: PAD.top - 6, fill: "#e2b23c", className: "cursor-pointer" },
  outside: { fillOpacity: 0.5 },
  termDot: { stroke: "#fff", strokeWidth: 1 },
  series: { pointerEvents: "none" },
  seriesLine: { fill: "none", strokeOpacity: 0.35, strokeWidth: 1.5 },
  pairMark: { pointerEvents: "none", stroke: "#c0392b", strokeWidth: 2, fill: "none" },
  pairDrop: { strokeDasharray: "4 3" },
  pairRing: { r: 9 },
  termNumber: { textAnchor: "middle", fontSize: 12, fill: INK },
  cutLine: { y1: PAD.top - 8, stroke: "#a8761c", strokeWidth: 2, strokeDasharray: "6 4", pointerEvents: "none" },
  limitLabel: { y: 13, textAnchor: "middle", fontSize: 13, fontWeight: "bold", fill: "var(--ink-primary)" },
  axisLabel: { textAnchor: "end", fontSize: 12, fontStyle: "italic", fill: INK },
} as const;

const BAND_LOOKS = {
  holds: { fill: "#2a9d8f", stroke: "#1f7f78" },
  breaks: { fill: "#e06a4f", stroke: "#c0392b" },
} as const;

/** The band every term beyond ℓ has to stay inside. */
export function EpsilonBand({ left, right, top, bottom, isOk }: EpsilonBandProps) {
  const look = isOk ? BAND_LOOKS.holds : BAND_LOOKS.breaks;
  const size = {
    width: roundToHundredth(Math.max(0, right - left)),
    height: roundToHundredth(Math.max(2, bottom - top)),
  };
  return (
    <rect x={roundToHundredth(left)} y={roundToHundredth(top)} {...size} {...CAUCHY_CHART.epsilonBand} {...look} />
  );
}

/** The two terms that break the band, joined by a dashed line. */
export function PairMark({ pair, last, x, y }: PairMarkProps) {
  return pair && pair.secondIndex <= last ? (
    <g {...CAUCHY_CHART.pairMark}>
      <line
        x1={roundToHundredth(x(pair.firstIndex))}
        y1={roundToHundredth(y(pair.firstValue))}
        x2={roundToHundredth(x(pair.secondIndex))}
        y2={roundToHundredth(y(pair.secondValue))}
        {...CAUCHY_CHART.pairDrop}
      />
      <circle
        cx={roundToHundredth(x(pair.firstIndex))}
        cy={roundToHundredth(y(pair.firstValue))}
        {...CAUCHY_CHART.pairRing}
      />
      <circle
        cx={roundToHundredth(x(pair.secondIndex))}
        cy={roundToHundredth(y(pair.secondValue))}
        {...CAUCHY_CHART.pairRing}
      />
    </g>
  ) : null;
}

/** One sequence: a faint line and a dot for every term. */
export function SeriesLine({ values, yRaw, height, x, y, probe, limit, color }: SeriesLineProps) {
  const createTermMark = (value: number, index: number) => {
    const isOut = yRaw(value) < PAD.top - 0.5 || yRaw(value) > height - PAD.bottom + 0.5;
    const outPath = `M${roundToHundredth(x(index) - 4)} ${roundToHundredth(y(value))} L${roundToHundredth(x(index) + 4)} ${roundToHundredth(y(value))} L${roundToHundredth(x(index))} ${roundToHundredth(y(value) + (yRaw(value) < PAD.top ? -6 : 6))} Z`;
    const dotRadius = probe === index ? 6 : 4.5;
    const dotOpacity = index > limit ? 1 : 0.45;
    return isOut ? (
      <path key={index} d={outPath} fill={color} {...CAUCHY_CHART.outside} />
    ) : (
      <circle
        key={index}
        cx={roundToHundredth(x(index))}
        cy={roundToHundredth(y(value))}
        r={dotRadius}
        fill={color}
        fillOpacity={dotOpacity}
        {...CAUCHY_CHART.termDot}
      />
    );
  };
  const termMarks = map(values, createTermMark);
  const createLinePoint = (value: number, index: number) =>
    `${roundToHundredth(x(index))},${roundToHundredth(y(value))}`;
  const linePoints = map(values, createLinePoint).join(" ");
  return (
    <g {...CAUCHY_CHART.series}>
      <polyline points={linePoints} {...CAUCHY_CHART.seriesLine} stroke={color} />
      {termMarks}
    </g>
  );
}

/** One grid line with its value beside it. */
export function AxisLine({ width, y, tickValue, span, mark }: AxisLineProps) {
  return (
    <g>
      <line
        {...CAUCHY_CHART.gridLine}
        x2={width - PAD.right}
        y1={roundToHundredth(y(tickValue))}
        y2={roundToHundredth(y(tickValue))}
      />
      <text {...CAUCHY_CHART.tickLabel} y={roundToHundredth(y(tickValue))}>
        {tickText(tickValue, span, mark)}
      </text>
    </g>
  );
}
