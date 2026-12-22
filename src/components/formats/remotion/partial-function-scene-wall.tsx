"use client";

import React from "react";
import { constant, indexOf, map, round } from "lodash-es";
import { match } from "ts-pattern";
import { HUE, type SceneEntry } from "./partial-function-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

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
  readonly columnMark?: (x: string) => { text: string; color: string } | null;
}

const dotFill = (tone: SceneEntry["tone"]) =>
  match(tone ?? "chalk")
    .with("warn", constant(HUE.warn))
    .with("gold", constant(HUE.gold))
    .otherwise(constant(HUE.chalk));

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
  readonly columnMark: ((x: string) => { text: string; color: string } | null) | undefined;
  readonly y: number;
  readonly height: number;
  readonly centerX: (signal: string) => number;
  readonly colorOf: (x: string) => string;
}

/** The signals along the foot of the wall, each with its verdict. */
function SignalTags({ signals, columnMark, y, height, centerX, colorOf }: SignalTagsProps) {
  const renderSignalTag = (signal: string) => {
    const mark = columnMark?.(signal) ?? null;
    const markTextY = y + height + 54;
    const signalMark = mark ? (
      <text x={centerX(signal)} y={markTextY} {...WALL_SVG.markText} fill={mark.color}>
        {mark.text}
      </text>
    ) : null;
    const signalTagKey = `c${signal}`;
    const signalPatch = { x: centerX(signal) - 12, y: y + height + 10 };
    const signalTextY = y + height + 26;
    return (
      <g key={signalTagKey}>
        <rect {...signalPatch} {...WALL_SVG.signalPatch} fill={colorOf(signal)} />
        <text x={centerX(signal)} y={signalTextY} {...WALL_SVG.signalText}>
          {signal}
        </text>
        {signalMark}
      </g>
    );
  };
  const signalTags = map(signals, renderSignalTag);
  return <>{signalTags}</>;
}

/** Nurul's chalk wall: one column per signal (lantern chips along the bottom), one row per reply (first lowest). */
export function WallSvg({
  x,
  y,
  cell,
  signals,
  replies,
  entries,
  colorOf,
  title,
  sweep = -1,
  columnMark,
}: WallSvgProps) {
  const width = signals.length * cell;
  const height = replies.length * cell;
  const centerX = (signal: string) => round(x + indexOf(signals, signal) * cell + cell / 2, 2);
  const centerY = (reply: string) => round(y + height - indexOf(replies, reply) * cell - cell / 2, 2);
  const titleText = { x: x + width / 2, y: y - 14 };
  const wallTitle = title ? (
    <Drawing.Text {...titleText} {...WALL_SVG.titleText}>
      {title}
    </Drawing.Text>
  ) : null;
  const sweepBand = { x: x + sweep * cell, y: y - 6, width: cell, height: height + 12 };
  const sweepBeam = sweep >= 0 ? <Drawing.Rectangle {...sweepBand} {...WALL_SVG.sweepBand} /> : null;
  const renderColumnLine = (signal: string, index: number) => {
    const columnLineKey = `v${signal}`;
    const columnLine = { x1: x + index * cell, y1: y, x2: x + index * cell, y2: y + height, stroke: HUE.line };
    return <Drawing.Line key={columnLineKey} {...columnLine} />;
  };
  const columnLines = map(signals, renderColumnLine);
  const renderRowLine = (reply: string, index: number) => {
    const rowLineKey = `h${reply}`;
    const rowLine = { x1: x, y1: y + index * cell, x2: x + width, y2: y + index * cell, stroke: HUE.line };
    return <Drawing.Line key={rowLineKey} {...rowLine} />;
  };
  const rowLines = map(replies, renderRowLine);
  const renderReplyName = (reply: string) => {
    const replyTextKey = `r${reply}`;
    const replyText = { x: x - 20, y: centerY(reply) + 5 };
    return (
      <Drawing.Text key={replyTextKey} {...replyText} {...WALL_SVG.replyText}>
        {reply}
      </Drawing.Text>
    );
  };
  const replyNames = map(replies, renderReplyName);
  const renderEntryDot = ({ x, y, progress, tone }: SceneEntry) => {
    const entryDotKey = `${x}-${y}`;
    const entryDotRadius = round(cell * 0.24 * progress, 2);
    return <Drawing.Circle key={entryDotKey} cx={centerX(x)} cy={centerY(y)} r={entryDotRadius} fill={dotFill(tone)} />;
  };

  const entryDots = map(entries, renderEntryDot);
  const wall = { x: x - 6, y: y - 6, width: width + 12, height: height + 12 };
  return (
    <Drawing.Group>
      {wallTitle}
      <Drawing.Rectangle {...wall} {...WALL_SVG.wall} />
      {sweepBeam}
      {columnLines}
      {rowLines}
      {replyNames}
      <SignalTags signals={signals} columnMark={columnMark} y={y} height={height} centerX={centerX} colorOf={colorOf} />
      {entryDots}
    </Drawing.Group>
  );
}
