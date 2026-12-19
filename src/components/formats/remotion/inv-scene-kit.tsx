"use client";

import React from "react";
import { find, map, split } from "lodash-es";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit";
import type { StageLabels } from "./stage-kit";

export const INV_VIEW = "0 0 880 330";

/** A sign (left) or a spelling (right) of a panel; `slot` is its row. */
export interface WayNode {
  readonly id: string;
  readonly slot: number;
  readonly opacity?: number;
  readonly ring?: SceneTone;
  readonly ringP?: number;
}

/** An arrow of f (left → right, bowing up) or of a way back (right → left, dashed, bowing down). */
export interface WayArrow {
  readonly from: string;
  readonly to: string;
  /** Drawing progress 0 → 1. */
  readonly p: number;
  readonly tone?: SceneTone;
}

interface TwoWayPanelProps {
  readonly uid: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly left: WayNode[];
  readonly right: WayNode[];
  readonly forth: WayArrow[];
  readonly back: WayArrow[];
  readonly title?: string;
  readonly leftLabel?: string;
  readonly rightLabel?: string;
  readonly gap?: number;
}

const NODE = { w: 58, h: 30 };
const TONES: SceneTone[] = ["base", "gold", "teal", "coral"];

/** Signs on the left (leaf pills), spellings on the right (paper slips), f going over and the way back coming under. */
export function TwoWayPanel({ uid, x, y, width, left, right, forth, back, title, leftLabel, rightLabel, gap = 44 }: TwoWayPanelProps) {
  const lx = x + NODE.w / 2 + 4;
  const rx = x + width - NODE.w / 2 - 4;
  const rowY = (slot: number) => y + 50 + slot * gap;
  const at = (nodes: WayNode[], id: string) => find(nodes, { id });
  const curve = (a: WayArrow, isForth: boolean) => {
    const p = at(isForth ? left : right, a.from);
    const q = at(isForth ? right : left, a.to);
    if (!p || !q) return null;
    const tone = a.tone ?? (isForth ? "base" : "gold");
    const [y1, y2] = [rowY(p.slot), rowY(q.slot)];
    const [x1, x2] = isForth ? [lx + NODE.w / 2 + 2, rx - NODE.w / 2 - 6] : [rx - NODE.w / 2 - 2, lx + NODE.w / 2 + 6];
    const bow = isForth ? -16 : 16;
    const arrowKey = `${isForth ? "f" : "g"}-${a.from}-${a.to}`;
    const arrowWidth = isForth ? 2.6 : 3.2;
    const arrowHead = a.p > 0.96 ? `url(#${uid}-${tone})` : undefined;
    return (
      <path
        key={arrowKey}
        d={`M${x1} ${y1 + bow / 4} C${(x1 + x2) / 2} ${y1 + bow} ${(x1 + x2) / 2} ${y2 + bow} ${x2} ${y2 + bow / 3}`}
        pathLength={1}
        fill="none"
        stroke={TONE_HEX[tone]}
        strokeWidth={arrowWidth}
        strokeDasharray="1"
        strokeDashoffset={1 - a.p}
        markerEnd={arrowHead}
      />
    );
  };
  const node = ({ id, ring, slot, ringP, opacity }: WayNode, cx: number, isLeaf: boolean) => {
    const nodeKey = `${isLeaf ? "a" : "b"}-${id}`;
    const ringRadius = isLeaf ? 21 : 9;
    const nodeRing = ring ? <rect x={cx - NODE.w / 2 - 6} y={rowY(slot) - NODE.h / 2 - 6} width={NODE.w + 12} height={NODE.h + 12} rx={ringRadius} fill="none" stroke={TONE_HEX[ring]} strokeWidth="3" strokeDasharray="6 4" opacity={ringP ?? 1} /> : null;
    const nodeRadius = isLeaf ? NODE.h / 2 : 5;
    const nodeFill = isLeaf ? "#3a2c16" : "#13202e";
    const nodeStroke = isLeaf ? "#d9b56a" : TONE_HEX.gold;
    const nodeFontStyle = isLeaf ? "italic" : "normal";
    return (
      <g key={nodeKey} opacity={opacity ?? 1}>
        {nodeRing}
        <rect x={cx - NODE.w / 2} y={rowY(slot) - NODE.h / 2} width={NODE.w} height={NODE.h} rx={nodeRadius} fill={nodeFill} stroke={nodeStroke} strokeWidth="2.5" />
        <text x={cx} y={rowY(slot) + 6} textAnchor="middle" fill={TONE_HEX.base} fontSize="17" fontWeight="bold" fontStyle={nodeFontStyle}>{id}</text>
      </g>
    );
  };

  const arrowHeads = map(TONES, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX[tone]} />
    </marker>
  ));
  const panelTitle = title ? <text x={x + width / 2} y={y - 10} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold">{title}</text> : null;
  const leftCaption = leftLabel ? <text x={lx} y={y + 16} textAnchor="middle" fill="#d9b56a" fontSize="15" fontWeight="bold">{leftLabel}</text> : null;
  const rightCaption = rightLabel ? <text x={rx} y={y + 16} textAnchor="middle" fill={TONE_HEX.gold} fontSize="15" fontWeight="bold">{rightLabel}</text> : null;
  const forthArrows = map(forth, (a) => curve(a, true));
  const backArrows = map(back, (a) => curve(a, false));
  const leftNodes = map(left, (n) => node(n, lx, true));
  const rightNodes = map(right, (n) => node(n, rx, false));
  return (
    <g>
      <defs>
        {arrowHeads}
      </defs>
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
