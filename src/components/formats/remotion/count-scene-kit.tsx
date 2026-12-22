"use client";

import React from "react";
import { match } from "ts-pattern";
import { constant, round } from "lodash-es";
import { HUE } from "./count-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

const SCROLL_SVG = {
  sheet: { height: 24, rx: 5 },
  roll: { width: 6, height: 28, rx: 3, fill: "#C9A35D" },
  groupText: { textAnchor: "middle", fill: HUE.dusk, fontSize: "13", fontWeight: "bold" },
} as const;

interface ScrollSvgProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly tone?: "plain" | "gold" | "coral";
  readonly width?: number;
  readonly opacity?: number;
}

/** A rolled guest list: a paper scroll with a red tie, its group written on it. */
export function ScrollSvg({ x, y, text, tone = "plain", width = 72, opacity = 1 }: ScrollSvgProps) {
  const paper = match(tone)
    .with("gold", constant(HUE.gold))
    .with("coral", constant(HUE.coral))
    .otherwise(constant("#F2ECD8"));
  const scrollOpacity = round(opacity, 2);
  const sheet = { x: x - width / 2, y: y - 12, width };
  const leftRoll = { x: x - width / 2 - 4, y: y - 14 };
  const rightRoll = { x: x + width / 2 - 2, y: y - 14 };
  const groupTextY = y + 5;
  return (
    <Drawing.Group opacity={scrollOpacity}>
      <Drawing.Rectangle {...sheet} {...SCROLL_SVG.sheet} fill={paper} />
      <Drawing.Rectangle {...leftRoll} {...SCROLL_SVG.roll} />
      <Drawing.Rectangle {...rightRoll} {...SCROLL_SVG.roll} />
      <Drawing.Text x={x} y={groupTextY} {...SCROLL_SVG.groupText}>
        {text}
      </Drawing.Text>
    </Drawing.Group>
  );
}

const CELL_SVG = {
  checkMark: { stroke: HUE.ink, strokeWidth: "2.5", fill: "none" },
  ringFrame: { width: 40, height: 32, rx: 8, fill: "none", stroke: HUE.gold, strokeWidth: "2.5" },
  box: { width: 34, height: 26, rx: 6, stroke: HUE.muted, strokeWidth: "1" },
} as const;

interface CellSvgProps {
  readonly x: number;
  readonly y: number;
  readonly isOn: boolean;
  readonly ring?: number;
  readonly tone?: "green" | "coral";
  readonly opacity?: number;
}

/** One cell of the sheet of lists: a tick (house invited) or an empty box; `ring` marks the diagonal. */
export function CellSvg({ x, y, isOn, ring = 0, tone = "green", opacity = 1 }: CellSvgProps) {
  const fill = match({ isOn, tone })
    .with({ isOn: false }, constant(HUE.faint))
    .with({ tone: "coral" }, constant(HUE.coral))
    .otherwise(constant(HUE.green));
  const checkMarkPath = `M${x + 10} ${y + 13} l5 5 l9 -10`;
  const tick = isOn ? <Drawing.Path d={checkMarkPath} {...CELL_SVG.checkMark} /> : null;
  const ringFrame = { x: x - 3, y: y - 3, opacity: round(ring, 2) };
  const diagonalRing = ring > 0 ? <Drawing.Rectangle {...ringFrame} {...CELL_SVG.ringFrame} /> : null;
  const cellOpacity = round(opacity, 2);
  return (
    <Drawing.Group opacity={cellOpacity}>
      <Drawing.Rectangle x={x} y={y} {...CELL_SVG.box} fill={fill} />
      {tick}
      {diagonalRing}
    </Drawing.Group>
  );
}
