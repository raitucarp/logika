"use client";

import { round } from "lodash-es";
import { HUE, Tag } from "./cauchy-scene-kit";
import * as Drawing from "@/components/ui/Drawing";

export const X0 = 70;

export const X1 = 810;

export const WIDE = { y: 92, low: 0.9, high: 2.1 };

const ZOOM_Y = 214;

const MARK = {
  tick: { strokeWidth: 3 },
  dot: { r: 6 },
  tagText: { size: 15 },
} as const;

interface MarkProps {
  readonly x: number;
  readonly y: number;
  readonly color: string;
  readonly tag: string;
  readonly isUp: boolean;
}

/** One marker on a line: a tick, a dot, and its tag above (f, a) or below (g). */
export function Mark({ x, y, color, tag, isUp }: MarkProps) {
  const tagY = isUp ? y - 28 : y + 30;
  const tick = { x1: round(x, 2), x2: round(x, 2), y1: y - 12, y2: y + 12 };
  const dotCenterX = round(x, 2);
  return (
    <Drawing.Group>
      <Drawing.Line {...tick} stroke={color} {...MARK.tick} />
      <Drawing.Circle cx={dotCenterX} cy={y} {...MARK.dot} fill={color} />
      <Tag x={x} y={tagY} text={tag} {...MARK.tagText} color={color} />
    </Drawing.Group>
  );
}

export const BISECT_SCENE = {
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
  leastUpperBoundText: { x: 440, y: 306, size: 18, color: HUE.gold },
} as const;
