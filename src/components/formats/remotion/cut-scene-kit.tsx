"use client";

import { map, range, round } from "lodash-es";
import { fractionText, fraction } from "@/components/formats/labs/cut-fraction";
import type { FloodRibbonProps, FloodWaterBodyProps, FloodWaterSurfaceProps } from "./cut-scene-kit-types";
import * as Drawing from "@/components/ui/Drawing";

export const CUT_VIEW = "0 0 880 330";

export const HUE = {
  night: "#13191B",
  ink: "#F3EEE2",
  muted: "rgba(243,238,226,0.55)",
  faint: "rgba(243,238,226,0.14)",
  wood: "#8A6440",
  face: "#F6EFDF",
  water: "#4F9FB0",
  wet: "#5FD0BE",
  gold: "#EBC163",
  coral: "#F06449",
};

export interface PostSpecification {
  readonly x: number;
  /** Screen y of the window's bottom value `lo` and top value `hi`. */
  readonly yLow: number;
  readonly yHigh: number;
  readonly low: number;
  readonly high: number;
  /** Notches every 1/d; a label on every `every`-th one (in lowest terms, or as k/d when `keep`). */
  readonly denominator: number;
  readonly every: number;
  readonly isUnreduced?: boolean;
  /** Water level (a number in the window's units) or null for a dry post. */
  readonly level: number | null;
  /** Labels to the left (default) or right of the post. */
  readonly side?: -1 | 1;
}

/** Screen y of a value on a post. */
export const postY = ({ yLow, low, high, yHigh }: PostSpecification, reading: number) =>
  round(yLow + ((reading - low) / (high - low)) * (yHigh - yLow), 2);

const FLOOD_WATER = {
  body: { width: 140, fill: HUE.water, opacity: 0.35 },
  surface: { fill: "none", stroke: HUE.wet, strokeWidth: 2.5 },
} as const;

/** The water round a post, from its surface at `surfaceY` down past the post's foot. */
function FloodWaterBody({ x, surfaceY, footY }: FloodWaterBodyProps) {
  const body = { x: x - 70, y: surfaceY, height: Math.max(0, footY + 14 - surfaceY) };
  return <rect {...body} {...FLOOD_WATER.body} />;
}

/** The rippled surface line, drawn over the post's notches. */
function FloodWaterSurface({ x, surfaceY }: FloodWaterSurfaceProps) {
  const ripplePath = `M${x - 70} ${surfaceY} q17.5 -4 35 0 t35 0 t35 0 t35 0`;
  return <path d={ripplePath} {...FLOOD_WATER.surface} />;
}

const POST_SVG = {
  tickText: { fontSize: 14, fontWeight: "bold" },
  post: { width: 18, rx: 3, fill: HUE.face, stroke: HUE.wood, strokeWidth: 3 },
} as const;

/** A gauge post with its notches; the water stands to `level`, and every notch under it glows. */
export function PostSvg(otherPost: PostSpecification) {
  const side = otherPost.side ?? -1;
  const indices = range(
    Math.ceil(otherPost.low * otherPost.denominator),
    Math.floor(otherPost.high * otherPost.denominator) + 1
  );
  const waterY =
    otherPost.level === null
      ? null
      : postY(otherPost, Math.max(otherPost.low - 0.05, Math.min(otherPost.high + 0.05, otherPost.level)));
  const waterBody =
    waterY !== null ? <FloodWaterBody x={otherPost.x} surfaceY={waterY} footY={otherPost.yLow} /> : null;
  const renderGradation = (notchIndex: number) => {
    const notchValue = notchIndex / otherPost.denominator;
    const y = postY(otherPost, notchValue);
    const isWet = otherPost.level !== null && notchValue < otherPost.level;
    const isLabelled = notchIndex % otherPost.every === 0;
    const tickEnd = otherPost.x + (isLabelled ? 8 : 0);
    const tickStroke = isWet ? "#1F7F78" : "#2B2118";
    const tickWidth = isLabelled ? 2.4 : 1.4;
    const labelAnchor = side < 0 ? "end" : "start";
    const labelFill = isWet ? HUE.wet : HUE.ink;
    const labelText =
      otherPost.isUnreduced && notchIndex % otherPost.denominator !== 0
        ? `${notchIndex}/${otherPost.denominator}`
        : fractionText(fraction(notchIndex, otherPost.denominator));
    const tickText = { x: otherPost.x + side * 16, y: y + 5 };
    const tickLabel = isLabelled ? (
      <Drawing.Text {...tickText} textAnchor={labelAnchor} {...POST_SVG.tickText} fill={labelFill}>
        {labelText}
      </Drawing.Text>
    ) : null;
    const notchX1 = otherPost.x - 8;
    return (
      <Drawing.Group key={notchIndex}>
        <Drawing.Line x1={notchX1} y1={y} x2={tickEnd} y2={y} stroke={tickStroke} strokeWidth={tickWidth} />
        {tickLabel}
      </Drawing.Group>
    );
  };
  const gradations = map(indices, renderGradation);
  const waterLine = waterY !== null ? <FloodWaterSurface x={otherPost.x} surfaceY={waterY} /> : null;
  const post = { x: otherPost.x - 9, y: otherPost.yHigh - 16, height: otherPost.yLow - otherPost.yHigh + 32 };
  return (
    <Drawing.Group>
      {waterBody}
      <Drawing.Rectangle {...post} {...POST_SVG.post} />
      {gradations}
      {waterLine}
    </Drawing.Group>
  );
}

const FLOOD_RIBBON = {
  band: { width: 28, height: 6, rx: 2 },
  leader: { fill: "none", strokeWidth: 1.5, strokeDasharray: "4 3" },
  ribbonName: { fontSize: 14, fontWeight: "bold" },
} as const;

/** A ribbon tied round the post at a flood's height y, its name at height `ly` (default y) with a leader line. */
export function FloodRibbon({ x, y, labelY, text, tone, opacity = 1 }: FloodRibbonProps) {
  const at = labelY ?? y;
  const ribbonOpacity = round(opacity, 2);
  const band = { x: x - 14, y: y - 3 };
  const leaderPath = `M${x + 14} ${y} L${x + 40} ${y} L${x + 60} ${at}`;
  const ribbonName = { x: x + 66, y: at + 5 };
  return (
    <Drawing.Group opacity={ribbonOpacity}>
      <Drawing.Rectangle {...band} {...FLOOD_RIBBON.band} fill={tone} />
      <Drawing.Path d={leaderPath} {...FLOOD_RIBBON.leader} stroke={tone} />
      <Drawing.Text {...ribbonName} {...FLOOD_RIBBON.ribbonName} fill={tone}>
        {text}
      </Drawing.Text>
    </Drawing.Group>
  );
}
