"use client";

import React from "react";
import { find, map, split } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import type { StageLabels } from "./stage-kit";
import {
  type WayNode,
  type WayArrow,
  type TwoWayPanelProps,
  NODE,
  IS_FORTH,
  TONES,
  WayCurve,
  NODE_LOOKS,
  WayNodeSvg,
} from "./inv-scene-kit-parts";

const TWO_WAY_PANEL = {
  titleText: { textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  leftText: { textAnchor: "middle", fill: "#d9b56a", fontSize: "15", fontWeight: "bold" },
  rightText: { textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "15", fontWeight: "bold" },
} as const;

/** Signs on the left (leaf pills), spellings on the right (paper slips), f going over and the way back coming under. */
export function TwoWayPanel({ uid, x, y, width, left, right, forth, back, title, leftLabel, rightLabel, gap = 44 }: TwoWayPanelProps) {
  const lx = x + NODE.w / 2 + 4;
  const rx = x + width - NODE.w / 2 - 4;
  const rowY = (slot: number) => y + 50 + slot * gap;
  const arrowHeads = map(TONES, (tone) => {
    const arrowheadId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  });
  const titleText = { x: x + width / 2, y: y - 10 };
  const panelTitle = title ? (
    <text {...titleText} {...TWO_WAY_PANEL.titleText}>
      {title}
    </text>
  ) : null;
  const leftTextY = y + 16;
  const leftCaption = leftLabel ? (
    <text x={lx} y={leftTextY} {...TWO_WAY_PANEL.leftText}>
      {leftLabel}
    </text>
  ) : null;
  const rightTextY = y + 16;
  const rightCaption = rightLabel ? (
    <text x={rx} y={rightTextY} {...TWO_WAY_PANEL.rightText}>
      {rightLabel}
    </text>
  ) : null;
  const forthArrows = map(forth, ({ from, to, p, tone = "base" }) => {
    const sign = find(left, { id: from });
    const spelling = find(right, { id: to });
    if (!sign || !spelling) return null;
    const arrowKey = `f-${from}-${to}`;
    const startX = lx + NODE.w / 2 + 2;
    const endX = rx - NODE.w / 2 - 6;
    return (
      <WayCurve
        key={arrowKey}
        uid={uid}
        startX={startX}
        endX={endX}
        startY={rowY(sign.slot)}
        endY={rowY(spelling.slot)}
        p={p}
        tone={tone}
        isForth={IS_FORTH}
      />
    );
  });
  const backArrows = map(back, ({ from, to, p, tone = "gold" }) => {
    const spelling = find(right, { id: from });
    const sign = find(left, { id: to });
    if (!spelling || !sign) return null;
    const arrowKey = `g-${from}-${to}`;
    const startX = rx - NODE.w / 2 - 2;
    const endX = lx + NODE.w / 2 + 6;
    return (
      <WayCurve
        key={arrowKey}
        uid={uid}
        startX={startX}
        endX={endX}
        startY={rowY(spelling.slot)}
        endY={rowY(sign.slot)}
        p={p}
        tone={tone}
      />
    );
  });
  const leftNodes = map(left, (node) => <WayNodeSvg key={node.id} node={node} cx={lx} cy={rowY(node.slot)} look={NODE_LOOKS.leaf} />);
  const rightNodes = map(right, (node) => <WayNodeSvg key={node.id} node={node} cx={rx} cy={rowY(node.slot)} look={NODE_LOOKS.paper} />);
  return (
    <g>
      <defs>{arrowHeads}</defs>
      {panelTitle}
      {leftCaption}
      {rightCaption}
      {forthArrows}
      {backArrows}
      {leftNodes}
      {rightNodes}
    </g>
  );
}

/** Nodes in rows 0, 1, 2, … from a list of ids. */
export const rows = (ids: string[]): WayNode[] => map(ids, (id, slot) => ({ id, slot }));

/** A comma list from the stage labels, with a fallback. */
export const listOf = (t: StageLabels, key: string, fallback: string) => split(t[key] ?? fallback, ",");

/** Arrows from a stage label like "ka>ka,ngka>ka": each pair drawn in turn from frame `start`, `step` frames apart. */
export const arrowsOf = (spec: string | undefined, frame: number, start: number, step = 4): WayArrow[] =>
  map(split(spec ?? "", ","), (pair, i) => {
    const [from, to] = split(pair, ">");
    return { from, to, p: grow(frame, start + i * step, start + i * step + 10) };
  });
