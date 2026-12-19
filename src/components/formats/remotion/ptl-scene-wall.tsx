"use client";

import React from "react";
import { indexOf, map, round } from "lodash-es";
import { match } from "ts-pattern";
import { HUE, type SceneEntry } from "./ptl-scene-kit-parts";

interface WallSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly signals: string[];
  readonly replies: string[];
  readonly entries: SceneEntry[];
  /** Lantern colour of a signal (its column chip). */
  readonly colorOf: (x: string) => string;
  readonly title?: string;
  /** Column lit by a sweeping lamp (index), or -1. */
  readonly sweep?: number;
  readonly colMark?: (x: string) => { text: string; color: string } | null;
}

const dotFill = (tone: SceneEntry["tone"]) =>
  match(tone ?? "chalk")
    .with("warn", () => HUE.warn)
    .with("gold", () => HUE.gold)
    .otherwise(() => HUE.chalk);

const WALL_SVG = {
  titleText: { textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" },
  sweepBand: { fill: "#FFE2A8", opacity: 0.55 },
  replyText: { textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  markText: { textAnchor: "middle", fontSize: "18", fontWeight: "bold" },
  signalPatch: { width: 24, height: 22, rx: "6" },
  signalText: { textAnchor: "middle", fill: "#0f172a", fontSize: "14", fontWeight: "bold" },
  wall: { rx: "8", fill: HUE.page },
} as const;

interface SignalTagsProps {
  readonly signals: string[];
  readonly colMark: ((x: string) => { text: string; color: string } | null) | undefined;
  readonly y: number;
  readonly h: number;
  readonly cx: (s: string) => number;
  readonly colorOf: (x: string) => string;
}

/** The signals along the foot of the wall, each with its verdict. */
function SignalTags({ signals, colMark, y, h, cx, colorOf }: SignalTagsProps) {
  const signalTags = map(signals, (s) => {
    const mark = colMark?.(s) ?? null;
    const markTextY = y + h + 54;
    const signalMark = mark ? (
      <text x={cx(s)} y={markTextY} {...WALL_SVG.markText} fill={mark.color}>
        {mark.text}
      </text>
    ) : null;
    const signalTagKey = `c${s}`;
    const signalPatch = { x: cx(s) - 12, y: y + h + 10 };
    const signalTextY = y + h + 26;
    return (
      <g key={signalTagKey}>
        <rect {...signalPatch} {...WALL_SVG.signalPatch} fill={colorOf(s)} />
        <text x={cx(s)} y={signalTextY} {...WALL_SVG.signalText}>
          {s}
        </text>
        {signalMark}
      </g>
    );
  });
  return <>{signalTags}</>;
}

/** Nurul's chalk wall: one column per signal (lantern chips along the bottom), one row per reply (first lowest). */
export function WallSvg({ x, y, cell, signals, replies, entries, colorOf, title, sweep = -1, colMark }: WallSvgProps) {
  const w = signals.length * cell;
  const h = replies.length * cell;
  const cx = (s: string) => round(x + indexOf(signals, s) * cell + cell / 2, 2);
  const cy = (r: string) => round(y + h - indexOf(replies, r) * cell - cell / 2, 2);
  const titleText = { x: x + w / 2, y: y - 14 };
  const wallTitle = title ? (
    <text {...titleText} {...WALL_SVG.titleText}>
      {title}
    </text>
  ) : null;
  const sweepBand = { x: x + sweep * cell, y: y - 6, width: cell, height: h + 12 };
  const sweepBeam = sweep >= 0 ? <rect {...sweepBand} {...WALL_SVG.sweepBand} /> : null;
  const columnLines = map(signals, (s, i) => {
    const columnLineKey = `v${s}`;
    return <line key={columnLineKey} x1={x + i * cell} y1={y} x2={x + i * cell} y2={y + h} stroke={HUE.line} />;
  });
  const rowLines = map(replies, (r, j) => {
    const rowLineKey = `h${r}`;
    return <line key={rowLineKey} x1={x} y1={y + j * cell} x2={x + w} y2={y + j * cell} stroke={HUE.line} />;
  });
  const replyNames = map(replies, (r) => {
    const replyTextKey = `r${r}`;
    const replyText = { x: x - 20, y: cy(r) + 5 };
    return (
      <text key={replyTextKey} {...replyText} {...WALL_SVG.replyText}>
        {r}
      </text>
    );
  });

  const entryDots = map(entries, ({ x, y, p, tone }) => {
    const entryDotKey = `${x}-${y}`;
    const entryDotRadius = round(cell * 0.24 * p, 2);
    return <circle key={entryDotKey} cx={cx(x)} cy={cy(y)} r={entryDotRadius} fill={dotFill(tone)} />;
  });
  const wall = { x: x - 6, y: y - 6, width: w + 12, height: h + 12 };
  return (
    <g>
      {wallTitle}
      <rect {...wall} {...WALL_SVG.wall} />
      {sweepBeam}
      {columnLines}
      {rowLines}
      {replyNames}
      <SignalTags signals={signals} colMark={colMark} y={y} h={h} cx={cx} colorOf={colorOf} />
      {entryDots}
    </g>
  );
}
