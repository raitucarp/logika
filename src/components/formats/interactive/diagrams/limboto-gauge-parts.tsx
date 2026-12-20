import React from "react";
import { map, range, round } from "lodash-es";
import { fractionText, fraction } from "@/components/formats/labs/cut-fraction";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WATER = washOf(INK.secondary, 22);

/** The post stands at X; the value v sits at height Y(v) (tanda nol at Y(0), the lake's dry-season level). */
export const X = 60;

export const Y = (postValue: number) => round(70 - (postValue + 1) * 16, 2);

const LABEL_TEXT = { fontSize: 4, fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface LabelProps {
  readonly x: number;
  readonly y: number;
  readonly content: string;
  readonly color?: string;
  readonly anchor?: "start" | "middle" | "end";
}

export function Label({ x, y, content, color = INK.soft, anchor = "middle" }: LabelProps) {
  return (
    <text x={x} y={y} textAnchor={anchor} {...LABEL_TEXT} fill={color}>
      {content}
    </text>
  );
}

const POST = {
  plate: { x: X - 5, anchor: "end" },
  waterline: { d: `M4 ${Y(0)} H116`, stroke: INK.secondary, strokeWidth: "0.6", strokeDasharray: "2 1.5" },
  post: {
    x: X - 2.5,
    y: Y(2.5) - 2,
    width: 5,
    height: Y(-1) - Y(2.5) + 6,
    fill: "none",
    stroke: INK.soft,
    strokeWidth: "0.9",
  },
} as const;

const renderGaugeTick = (index: number) => {
  const tickPath = `M${X - 2.5} ${Y(index / 4)} h${index % 2 === 0 ? 4 : 2.2}`;
  const tickWidth = index % 2 === 0 ? 0.6 : 0.35;
  return <path key={index} d={tickPath} stroke={INK.soft} strokeWidth={tickWidth} />;
};
const renderGaugeLabel = (postValue: number) => {
  const plateY = Y(postValue) + 1.4;
  return <Label key={postValue} {...POST.plate} y={plateY} content={fractionText(fraction(postValue))} />;
};

/** Step 1 · the post, a notch every quarter, plates at the whole numbers, and the lake at tanda nol. */
export function Post() {
  const gaugeTicks = map(range(-4, 11), renderGaugeTick);
  const gaugeLabels = map([-1, 0, 1, 2], renderGaugeLabel);
  return (
    <>
      <path {...POST.waterline} />
      <rect {...POST.post} />
      {gaugeTicks}
      {gaugeLabels}
    </>
  );
}

const FLOOD = {
  tick: { stroke: INK.secondary, strokeWidth: "0.8" },
  water: { x: X - 9, width: 18, fill: WATER, stroke: NO_OUTLINE },
  surface: { stroke: INK.secondary, strokeWidth: "0.9" },
  levelLabel: { x: X - 12, content: "√2", color: INK.secondary, anchor: "end" },
} as const;

const renderFloodTick = (index: number) => {
  const tickPath = `M${X - 2.5} ${Y(index / 4)} h${index % 2 === 0 ? 4 : 2.2}`;
  return <path key={index} d={tickPath} {...FLOOD.tick} />;
};

/** Step 2 · the great flood up to √2, every covered notch glowing. */
export function Flood() {
  const top = Y(Math.SQRT2);
  const floodTicks = map(range(-4, 6), renderFloodTick);
  const waterHeight = Y(0) - top;
  const surfacePath = `M${X - 9} ${top} q2.25 -1 4.5 0 t4.5 0 t4.5 0 t4.5 0`;
  const levelLabelY = top + 1.4;
  return (
    <>
      <rect {...FLOOD.water} y={top} height={waterHeight} />
      <path d={surfacePath} {...FLOOD.surface} />
      {floodTicks}
      <Label {...FLOOD.levelLabel} y={levelLabelY} />
    </>
  );
}

const RIBBONS = {
  band: { stroke: INK.gold, strokeWidth: "0.9" },
  fraction: { x: X + 15, color: INK.gold, anchor: "start" },
} as const;

const renderRibbon = ([numerator, denominator, labelY]: readonly [3, 4, 44] | readonly [4, 3, 28]) => {
  const ribbonKey = `${numerator}/${denominator}`;
  const bandPath = `M${X - 3} ${Y(numerator / denominator)} h6 L${X + 12} ${labelY} h2`;
  const fractionY = labelY + 1.4;
  return (
    <g key={ribbonKey}>
      <path d={bandPath} {...RIBBONS.band} />
      <Label {...RIBBONS.fraction} y={fractionY} content={fractionText(fraction(numerator, denominator))} />
    </g>
  );
};

/** Step 3 · Om Ilyas's ribbons at 3/4 and 4/3 under the great flood. */
export function Ribbons() {
  const ribbons = map(
    [
      [3, 4, 44],
      [4, 3, 28],
    ] as const,
    renderRibbon
  );
  return <>{ribbons}</>;
}
