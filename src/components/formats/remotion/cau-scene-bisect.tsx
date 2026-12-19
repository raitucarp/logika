"use client";

import React from "react";
import { round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { CAU_VIEW, HUE, SasandoString, Tag, fillLabel } from "./cau-scene-kit";
import { bisect } from "@/components/formats/labs/cau-bisect";
import { fracText, toNum } from "@/components/formats/labs/cau-rat";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** S = {x : x² < 2}, tuned from p = 2 above and q = 1 below (the topic's worked example). */
const SET = {
  id: "",
  label: "",
  kind: "squareBelow" as const,
  value: { p: 2, q: 1 },
  top: { p: 2, q: 1 },
  bottom: { p: 1, q: 1 },
  setTex: "",
  lubTag: "",
  note: "",
};
const ROWS = bisect(SET, 8);
const STEPS = 7;
const START = 8;
const EVERY = 11;
const X0 = 70;
const X1 = 810;
const WIDE = { y: 92, lo: 0.9, hi: 2.1 };
const ZOOM_Y = 214;

const MARK = {
  tick: { strokeWidth: 3 },
  dot: { r: 6 },
  tagText: { size: 15 },
} as const;

/** One marker on a line: a tick, a dot, and its tag above (f, a) or below (g). */
function Mark({
  x,
  y,
  color,
  tag,
  isUp,
}: {
  readonly x: number;
  readonly y: number;
  readonly color: string;
  readonly tag: string;
  readonly isUp: boolean;
}) {
  const tagY = isUp ? y - 28 : y + 30;
  const tick = { x1: round(x, 2), x2: round(x, 2), y1: y - 12, y2: y + 12 };
  const dotCx = round(x, 2);
  return (
    <g>
      <line {...tick} stroke={color} {...MARK.tick} />
      <circle cx={dotCx} cy={y} {...MARK.dot} fill={color} />
      <Tag x={x} y={tagY} text={tag} {...MARK.tagText} color={color} />
    </g>
  );
}

const BISECT_SCENE = {
  midMark: { y: ZOOM_Y, color: HUE.gold, isUp: true },
  sasando: { x0: X0, x1: X1, y: 22 },
  wideLine: { x1: X0, x2: X1, y1: WIDE.y, y2: WIDE.y, stroke: HUE.muted, strokeWidth: 2 },
  gapBand: { y: WIDE.y - 5, height: 10, fill: HUE.gold, fillOpacity: 0.35 },
  rootLine: { y1: WIDE.y - 18, y2: WIDE.y + 18, stroke: HUE.gold, strokeDasharray: "3 3" },
  upperDot: { cy: WIDE.y, r: 6, fill: HUE.coral },
  lowerDot: { cy: WIDE.y, r: 6, fill: HUE.teal },
  oneTag: { x: X0, y: WIDE.y + 26, text: "1", size: 14, color: HUE.muted },
  twoTag: { y: WIDE.y + 26, text: "2", size: 14, color: HUE.muted },
  zoomLine: { x1: X0, x2: X1, y1: ZOOM_Y, y2: ZOOM_Y, stroke: HUE.bamboo, strokeWidth: 4, strokeOpacity: 0.6 },
  zoomText: { x: X1, y: ZOOM_Y - 44, size: 14, color: HUE.muted, anchor: "end" },
  upperMark: { y: ZOOM_Y, color: HUE.coral, isUp: false },
  lowerMark: { y: ZOOM_Y, color: HUE.teal, isUp: false },
  gapText: { x: X0, y: ZOOM_Y - 44, size: 15, color: HUE.gold, anchor: "start" },
  lubText: { x: 440, y: 306, size: 18, color: HUE.gold },
} as const;

/**
 * Babak 3: completeness by halving. On the wide line f comes down from 2 and g comes up from 1 towards √2; on the
 * line below, the view zooms in two times at every step, so f and g stay apart on screen while the real gap halves:
 * 1, 1/2, 1/4, …, 1/128. Then [f] = [g] is the least upper bound.
 */
export function BisectScene({ frame, t }: ActProps) {
  const k = Math.min(STEPS, Math.max(0, Math.floor((frame - START) / EVERY)));
  const local = (frame - START - k * EVERY) / EVERY;
  const r = ROWS[k];
  const next = ROWS[Math.min(STEPS, k + 1)];
  const slide = k < STEPS ? interpolate(local, [0.15, 0.5], [0, 1], CLAMP) : 0;
  const zoom = k < STEPS ? interpolate(local, [0.55, 0.95], [0, 1], CLAMP) : 0;
  const f = toNum(r.f) + (toNum(next.f) - toNum(r.f)) * slide;
  const g = toNum(r.g) + (toNum(next.g) - toNum(r.g)) * slide;
  const wideX = (v: number) => X0 + ((v - WIDE.lo) / (WIDE.hi - WIDE.lo)) * (X1 - X0);
  // The zoomed view keeps f and g at 86% and 14% of its width, then zooms in two times once a step is taken.
  const halfOf = ({ gap }: typeof r) => toNum(gap) / 2 / 0.36;
  const midOf = ({ f, g }: typeof r) => (toNum(f) + toNum(g)) / 2;
  const half = halfOf(r) * (halfOf(next) / halfOf(r)) ** zoom;
  const mid = midOf(r) + (midOf(next) - midOf(r)) * zoom;
  const zoomX = (v: number) => X0 + ((v - (mid - half)) / (2 * half)) * (X1 - X0);
  const shown = slide >= 1 ? next : r;
  const n = slide >= 1 ? k + 1 : k;
  const lub = grow(frame, 98, 106);

  const midpointOpacity = round(1 - slide, 2);
  const midpointMark =
    k < STEPS ? (
      <g opacity={midpointOpacity}>
        <Mark x={zoomX(toNum(r.a))} {...BISECT_SCENE.midMark} tag={fillLabel(t.midTag, { n: k, v: fracText(r.a) })} />
      </g>
    ) : null;
  const sasandoAmp = 7 * (f - g) + 0.3;
  const gapBand = { x: round(wideX(g), 2), width: round(Math.max(1, wideX(f) - wideX(g)), 2) };
  const rootLine = { x1: round(wideX(Math.SQRT2), 2), x2: round(wideX(Math.SQRT2), 2) };
  const upperDotCx = round(wideX(f), 2);
  const lowerDotCx = round(wideX(g), 2);
  const twoTagX = wideX(2);
  const zoomTextText = fillLabel(t.zoomTag, { zoom: 2 ** n });
  const lubGroupOpacity = round(lub, 2);
  const lubTextText = t.lubLine ?? "";
  return (
    <svg viewBox={CAU_VIEW} style={FULL_SIZE}>
      <SasandoString {...BISECT_SCENE.sasando} amp={sasandoAmp} frame={frame} />
      <line {...BISECT_SCENE.wideLine} />
      <rect {...gapBand} {...BISECT_SCENE.gapBand} />
      <line {...rootLine} {...BISECT_SCENE.rootLine} />
      <circle cx={upperDotCx} {...BISECT_SCENE.upperDot} />
      <circle cx={lowerDotCx} {...BISECT_SCENE.lowerDot} />
      <Tag {...BISECT_SCENE.oneTag} />
      <Tag x={twoTagX} {...BISECT_SCENE.twoTag} />

      <line {...BISECT_SCENE.zoomLine} />
      <Tag {...BISECT_SCENE.zoomText} text={zoomTextText} />
      {midpointMark}
      <Mark x={zoomX(f)} {...BISECT_SCENE.upperMark} tag={fillLabel(t.upperTag, { n, v: fracText(shown.f) })} />
      <Mark x={zoomX(g)} {...BISECT_SCENE.lowerMark} tag={fillLabel(t.lowerTag, { n, v: fracText(shown.g) })} />
      <Tag {...BISECT_SCENE.gapText} text={fillLabel(t.gapTag, { gap: fracText(shown.gap) })} />
      <g opacity={lubGroupOpacity}>
        <Tag {...BISECT_SCENE.lubText} text={lubTextText} />
      </g>
    </svg>
  );
}
