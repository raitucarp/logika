"use client";

import React from "react";
import { includes, map, split, times, zipObject } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit";
import type { StageLabels } from "./stage-kit";

export const FNB_VIEW = "0 0 880 330";

/** A comma list from the stage labels, with a fallback. */
export const listOf = (t: StageLabels, key: string, fallback: string) => split(t[key] ?? fallback, ",");

export interface OvalArrow {
  readonly from: string;
  readonly to: string;
  /** Drawing progress 0 → 1. */
  readonly p: number;
  readonly tone?: SceneTone;
}

interface OvalMapProps {
  readonly uid: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly left: string[];
  readonly right: string[];
  readonly arrows: OvalArrow[];
  readonly leftLabel?: string;
  readonly rightLabel?: string;
  /** Members of the right oval lit as the daerah hasil, fading in with `litP`. */
  readonly lit?: string[];
  readonly litP?: number;
  /** Members of the left oval with a dashed gold ring (no value), fading in with `ringP`. */
  readonly ringed?: string[];
  readonly ringP?: number;
  /** Optional names written beside the dots (same order as `left` / `right`). */
  readonly leftNames?: string[];
  readonly rightNames?: string[];
}

const spots = (ids: string[], cx: number, cy: number, span: number) =>
  zipObject(ids, times(ids.length, (i) => ({ x: cx, y: cy + (ids.length > 1 ? (i / (ids.length - 1) - 0.5) * span : 0) })));

/** Two ovals (daerah asal, daerah kawan) with arrows growing from argument to value, for the animation scenes. */
export function OvalMap({ uid, x, y, width, height, left, right, arrows, leftLabel, rightLabel, lit = [], litP = 0, ringed = [], ringP = 0, leftNames = [], rightNames = [] }: OvalMapProps) {
  const cy = y + height / 2;
  const [lx, rx] = [x + width * 0.24, x + width * 0.76];
  const [ovalRx, ovalRy] = [width * 0.17, height * 0.46];
  const at = spots(left, lx, cy, height * 0.66);
  const to = spots(right, rx, cy, height * 0.7);
  const r = right.length > 5 ? 11 : 14;
  const tones: SceneTone[] = ["base", "gold", "teal", "coral"];
  const dot = (id: string, p: { readonly x: number; readonly y: number }, side: "l" | "r", name?: string) => {
    const ringedMark = side === "l" && includes(ringed, id) ? <circle cx={p.x} cy={p.y} r={r + 7} fill="none" stroke={TONE_HEX.gold} strokeWidth="2.5" strokeDasharray="5 4" opacity={ringP} /> : null;
    const litHalo = side === "r" && includes(lit, id) ? <circle cx={p.x} cy={p.y} r={r + 6} fill={TONE_HEX.teal} opacity={0.35 * litP} /> : null;
    const dotFontSize = r > 12 ? 15 : 13;
    const nameX = side === "l" ? p.x - r - 8 : p.x + r + 8;
    const nameAnchor = side === "l" ? "end" : "start";
    const nameLabel = name ? <text x={nameX} y={p.y + 5} textAnchor={nameAnchor} fill="rgba(246,240,228,0.8)" fontSize="13">{name}</text> : null;
    return (
      <g key={`${side}-${id}`}>
        {ringedMark}
        {litHalo}
        <circle cx={p.x} cy={p.y} r={r} fill="#13202e" stroke={TONE_HEX.teal} strokeWidth="2.5" />
        <text x={p.x} y={p.y + 5} textAnchor="middle" fill={TONE_HEX.base} fontSize={dotFontSize} fontWeight="bold">{id}</text>
        {nameLabel}
      </g>
    );
  };
  const arrowHeads = map(tones, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX[tone]} />
    </marker>
  ));
  const ovals = map([lx, rx], (cx, i) => {
    const ovalLabel = i === 0 ? leftLabel : rightLabel;
    return (
      <g key={cx}>
        <ellipse cx={cx} cy={cy} rx={ovalRx} ry={ovalRy} fill="rgba(19,32,46,0.55)" stroke="rgba(246,240,228,0.35)" strokeWidth="2" />
        <text x={cx} y={y - 4} textAnchor="middle" fill="rgba(246,240,228,0.75)" fontSize="14">{ovalLabel}</text>
      </g>
    );
  });
  const mapArrows = map(arrows, (a) => {
    const p = at[a.from];
    const q = to[a.to];
    if (!p || !q) return null;
    const tone = a.tone ?? "base";
    const [sx, ex] = [p.x + r + 2, q.x - r - 6];
    const arrowWidth = tone === "base" ? 2.5 : 3.5;
    const arrowOpacity = a.p > 0 ? 1 : 0;
    const arrowHead = a.p > 0.96 ? `url(#${uid}-${tone})` : undefined;
    return (
      <path
        key={`${a.from}>${a.to}`}
        d={`M${sx} ${p.y} Q${(sx + ex) / 2} ${(p.y + q.y) / 2 - 18} ${ex} ${q.y}`}
        pathLength={1}
        fill="none"
        stroke={TONE_HEX[tone]}
        strokeWidth={arrowWidth}
        strokeDasharray="1"
        strokeDashoffset={1 - a.p}
        opacity={arrowOpacity}
        markerEnd={arrowHead}
      />
    );
  });
  const leftDots = map(left, (id, i) => dot(id, at[id], "l", leftNames[i]));
  const rightDots = map(right, (id, i) => dot(id, to[id], "r", rightNames[i]));
  return (
    <g>
      <defs>
        {arrowHeads}
      </defs>
      {ovals}
      {mapArrows}
      {leftDots}
      {rightDots}
    </g>
  );
}
