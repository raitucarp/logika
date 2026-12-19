"use client";

import React from "react";
import { find, map } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit";

export const FNK_VIEW = "0 0 880 330";

/** A dot of one side of a mapping picture; `slot` is its row (may be fractional while it slides). */
export interface PanelNode {
  readonly id: string;
  readonly label: string;
  readonly slot: number;
  readonly opacity?: number;
  /** Coloured ring around the dot (coral = empty mat, gold = shared mat). */
  readonly ring?: SceneTone;
  readonly ringP?: number;
}

export interface PanelArrow {
  readonly from: string;
  readonly to: string;
  /** Drawing progress 0 → 1. */
  readonly p: number;
  readonly tone?: SceneTone;
}

interface MappingPanelProps {
  readonly uid: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly left: PanelNode[];
  readonly right: PanelNode[];
  /** How many rows the right oval spans (shrinks when mats are rolled away). */
  readonly rightSpan: number;
  readonly arrows: PanelArrow[];
  readonly title?: string;
  readonly leftLabel?: string;
  readonly rightLabel?: string;
  /** Distance between rows. */
  readonly gap?: number;
}

const ARROW_TONES: SceneTone[] = ["base", "gold", "teal", "coral"];
const GAP = 46;
const R = 16;

/** Two ovals like the pictures of the lesson, dancers on the left and mats on the right, joined by arrows. */
export function MappingPanel({ uid, x, y, width, left, right, rightSpan, arrows, title, leftLabel, rightLabel, gap = GAP }: MappingPanelProps) {
  const lx = x + 44;
  const rx = x + width - 44;
  const rowY = (slot: number) => y + 56 + slot * gap;
  const oval = (cx: number, span: number, stroke: string) => (
    <ellipse cx={cx} cy={rowY((span - 1) / 2)} rx={36} ry={Math.max(0, span - 1) * gap / 2 + 28} stroke={stroke} strokeWidth="2.5" fill="none" opacity={0.7} />
  );
  const arrowHeads = map(ARROW_TONES, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX[tone]} />
    </marker>
  ));
  const panelTitle = title ? <text x={x + width / 2} y={y - 12} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold">{title}</text> : null;
  const leftCaption = leftLabel ? <text x={lx} y={y + 14} textAnchor="middle" fill={TONE_HEX.teal} fontSize="15" fontWeight="bold">{leftLabel}</text> : null;
  const rightCaption = rightLabel ? <text x={rx} y={y + 14} textAnchor="middle" fill={TONE_HEX.gold} fontSize="15" fontWeight="bold">{rightLabel}</text> : null;
  const panelArrows = map(arrows, (a) => {
    const from = find(left, { id: a.from });
    const to = find(right, { id: a.to });
    if (!from || !to) return null;
    const [y1, y2] = [rowY(from.slot), rowY(to.slot)];
    const tone = a.tone ?? "base";
    const arrowWidth = tone === "base" ? 2.6 : 3.6;
    const arrowHead = a.p > 0.96 ? `url(#${uid}-${tone})` : undefined;
    return (
      <path
        key={`${a.from}-${a.to}`}
        d={`M${lx + R + 2} ${y1} C${lx + 70} ${y1} ${rx - 70} ${y2} ${rx - R - 6} ${y2}`}
        pathLength={1}
        fill="none"
        stroke={TONE_HEX[tone]}
        strokeWidth={arrowWidth}
        strokeDasharray="1"
        strokeDashoffset={1 - a.p}
        markerEnd={arrowHead}
      />
    );
  });
  const panelNodes = map([...map(left, (n) => ({ n, cx: lx })), ...map(right, (n) => ({ n, cx: rx }))], ({ n, cx }) => {
    const nodeRing = n.ring ? <circle cx={cx} cy={rowY(n.slot)} r={R + 7} fill="none" stroke={TONE_HEX[n.ring]} strokeWidth="3" strokeDasharray="6 4" opacity={n.ringP ?? 1} /> : null;
    const nodeStroke = cx === lx ? TONE_HEX.teal : TONE_HEX.gold;
    const nodeFontStyle = cx === lx ? "italic" : "normal";
    return (
      <g key={`${cx}-${n.id}`} opacity={n.opacity ?? 1}>
        {nodeRing}
        <circle cx={cx} cy={rowY(n.slot)} r={R} fill="#13202e" stroke={nodeStroke} strokeWidth="3" />
        <text x={cx} y={rowY(n.slot) + 6} textAnchor="middle" fill={TONE_HEX.base} fontSize="17" fontWeight="bold" fontStyle={nodeFontStyle}>{n.label}</text>
      </g>
    );
  });
  return (
    <g>
      <defs>
        {arrowHeads}
      </defs>
      {panelTitle}
      {leftCaption}
      {rightCaption}
      {oval(lx, left.length, TONE_HEX.teal)}
      {oval(rx, rightSpan, TONE_HEX.gold)}
      {panelArrows}
      {panelNodes}
    </g>
  );
}

/** Nodes in rows 0, 1, 2, … from a list of symbols. */
export const column = (ids: string[]): PanelNode[] => map(ids, (id, slot) => ({ id, label: id, slot }));
