"use client";

import React from "react";
import { includes, map, split, times, zipObject } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit";

export interface FnbSceneProps {
  frame: number;
  t: Record<string, string>;
}

export const FNB_VIEW = "0 0 880 330";

/** A comma list from the stage labels, with a fallback. */
export const listOf = (t: Record<string, string>, key: string, fallback: string) => split(t[key] ?? fallback, ",");

export interface OvalArrow {
  from: string;
  to: string;
  /** Drawing progress 0 → 1. */
  p: number;
  tone?: SceneTone;
}

interface OvalMapProps {
  uid: string;
  x: number;
  y: number;
  width: number;
  height: number;
  left: string[];
  right: string[];
  arrows: OvalArrow[];
  leftLabel?: string;
  rightLabel?: string;
  /** Members of the right oval lit as the daerah hasil, fading in with `litP`. */
  lit?: string[];
  litP?: number;
  /** Members of the left oval with a dashed gold ring (no value), fading in with `ringP`. */
  ringed?: string[];
  ringP?: number;
  /** Optional names written beside the dots (same order as `left` / `right`). */
  leftNames?: string[];
  rightNames?: string[];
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
  const dot = (id: string, p: { x: number; y: number }, side: "l" | "r", name?: string) => (
    <g key={`${side}-${id}`}>
      {side === "l" && includes(ringed, id) && <circle cx={p.x} cy={p.y} r={r + 7} fill="none" stroke={TONE_HEX.gold} strokeWidth="2.5" strokeDasharray="5 4" opacity={ringP} />}
      {side === "r" && includes(lit, id) && <circle cx={p.x} cy={p.y} r={r + 6} fill={TONE_HEX.teal} opacity={0.35 * litP} />}
      <circle cx={p.x} cy={p.y} r={r} fill="#13202e" stroke={TONE_HEX.teal} strokeWidth="2.5" />
      <text x={p.x} y={p.y + 5} textAnchor="middle" fill={TONE_HEX.base} fontSize={r > 12 ? 15 : 13} fontWeight="bold">{id}</text>
      {name && (
        <text x={side === "l" ? p.x - r - 8 : p.x + r + 8} y={p.y + 5} textAnchor={side === "l" ? "end" : "start"} fill="rgba(246,240,228,0.8)" fontSize="13">{name}</text>
      )}
    </g>
  );
  return (
    <g>
      <defs>
        {map(tones, (tone) => (
          <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX[tone]} />
          </marker>
        ))}
      </defs>
      {map([lx, rx], (cx, i) => (
        <g key={cx}>
          <ellipse cx={cx} cy={cy} rx={ovalRx} ry={ovalRy} fill="rgba(19,32,46,0.55)" stroke="rgba(246,240,228,0.35)" strokeWidth="2" />
          <text x={cx} y={y - 4} textAnchor="middle" fill="rgba(246,240,228,0.75)" fontSize="14">{i === 0 ? leftLabel : rightLabel}</text>
        </g>
      ))}
      {map(arrows, (a) => {
        const p = at[a.from];
        const q = to[a.to];
        if (!p || !q) return null;
        const tone = a.tone ?? "base";
        const [sx, ex] = [p.x + r + 2, q.x - r - 6];
        return (
          <path
            key={`${a.from}>${a.to}`}
            d={`M${sx} ${p.y} Q${(sx + ex) / 2} ${(p.y + q.y) / 2 - 18} ${ex} ${q.y}`}
            pathLength={1}
            fill="none"
            stroke={TONE_HEX[tone]}
            strokeWidth={tone === "base" ? 2.5 : 3.5}
            strokeDasharray="1"
            strokeDashoffset={1 - a.p}
            opacity={a.p > 0 ? 1 : 0}
            markerEnd={a.p > 0.96 ? `url(#${uid}-${tone})` : undefined}
          />
        );
      })}
      {map(left, (id, i) => dot(id, at[id], "l", leftNames[i]))}
      {map(right, (id, i) => dot(id, to[id], "r", rightNames[i]))}
    </g>
  );
}
