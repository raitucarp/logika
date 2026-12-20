"use client";

import React from "react";
import { map, range } from "lodash-es";
import type { PtlStripConfig } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { LAB_LOOKS, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

export const W = 320;

export const PAD = 22;

export const TOP_Y = 40;

export const LOW_Y = 104;

const GOLD = "var(--accent-gold)";

const TEAL = "var(--accent-secondary)";

const RED = "var(--accent-primary)";

const INK = "var(--ink-secondary)";

const UP_MARK = "↑";

export const PTL_STRIP_PANEL = {
  ghostArrow: { stroke: INK, strokeWidth: "0.6", opacity: 0.25 },
  tick: { stroke: INK, strokeWidth: "1" },
  tickLabel: { textAnchor: "middle", fontSize: "12", fill: "var(--ink-muted)" },
  axis: { stroke: INK, strokeWidth: "1.4" },
  arrow: { stroke: GOLD, strokeWidth: "2.4" },
  valueDot: { cy: LOW_Y, r: 6, fill: TEAL },
  argumentDot: { cy: TOP_Y, r: 6, fill: GOLD },
  undefinedDot: { cy: TOP_Y, r: 6, fill: "var(--bg-surface)", stroke: RED, strokeWidth: "2", strokeDasharray: "2 2" },
  undefinedMark: { y: TOP_Y - 8, fontSize: "16", fontWeight: "bold", fill: RED },
  stripFrame: { className: ptl.frame({ className: "space-y-3" }) },
  stripTitle: { className: "font-display text-lg font-bold" },
  stripHint: { className: "mt-1 text-sm leading-relaxed text-ink-soft" },
  drawing: { viewBox: `0 0 ${W} 136`, className: LAB_LOOKS.drawing, fill: "none" },
  argumentRowName: { x: PAD, y: 16, fontSize: "12", fill: "var(--ink-muted)" },
  valueRowName: { x: PAD, y: 130, fontSize: "12", fill: "var(--ink-muted)" },
  sliderField: { className: "block space-y-1" },
} as const;

/** The strand from an argument down to its value. */
export function DefinedStrand({ x, y }: { readonly x: number; readonly y: number }) {
  const arrowPath = `M${x} ${TOP_Y} L${y} ${LOW_Y}`;
  return (
    <g>
      <path d={arrowPath} {...PTL_STRIP_PANEL.arrow} />
      <circle cx={y} {...PTL_STRIP_PANEL.valueDot} />
      <circle cx={x} {...PTL_STRIP_PANEL.argumentDot} />
    </g>
  );
}

/** The argument without a value: an open dot, and no strand below it. */
export function UndefinedStrand({ x }: { readonly x: number }) {
  const undefinedMarkX = x + 12;
  return (
    <g>
      <circle cx={x} {...PTL_STRIP_PANEL.undefinedDot} />
      <text x={undefinedMarkX} {...PTL_STRIP_PANEL.undefinedMark}>
        {UP_MARK}
      </text>
    </g>
  );
}

interface StripAxisProps {
  readonly min: number;
  readonly max: number;
  readonly px: (v: number) => number;
  readonly y: number;
}

/** A number line with its ticks. */
export function StripAxis({ min, max, px, y }: StripAxisProps) {
  const axisTicks = map(range(Math.ceil(min), Math.floor(max) + 1), (t) => {
    const tickPath = `M${px(t)} ${y - 4} V${y + 4}`;
    const tickLabelY = y + 16;
    return (
      <g key={t}>
        <path d={tickPath} {...PTL_STRIP_PANEL.tick} />
        <text x={px(t)} y={tickLabelY} {...PTL_STRIP_PANEL.tickLabel}>
          {t}
        </text>
      </g>
    );
  });
  const axisPath = `M${PAD - 8} ${y} H${W - PAD + 8}`;
  return (
    <g>
      <path d={axisPath} {...PTL_STRIP_PANEL.axis} />
      {axisTicks}
    </g>
  );
}

interface ArgumentSliderProps {
  readonly config: PtlStripConfig;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly x: number;
  readonly changeX: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
}

/** Move x along its line. */
export function ArgumentSlider({ config, min, max, step, x, changeX }: ArgumentSliderProps) {
  return (
    <label {...PTL_STRIP_PANEL.sliderField}>
      <span className={lab.label()}>
        <RichMathText text={config.sliderLabel} />
      </span>
      <input type={RANGE_TYPE} min={min} max={max} step={step} value={x} onChange={changeX} className={ptl.slider()} />
    </label>
  );
}
