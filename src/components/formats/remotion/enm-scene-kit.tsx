"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";

export const ENM_VIEW = "0 0 880 330";

export const HUE = {
  wall: "#B98E5C",
  door: "#7A5232",
  frame: "#2E2018",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.45)",
  ulin: "#3B2A1E",
};

/** How a door looks in a scene: lit with its turn, waiting after the endless run, unknowable, or dark. */
export type DoorState = { kind: "lit"; badge: string; p: number } | { kind: "late"; badge: string; p: number } | { kind: "unknown"; badge: string } | { kind: "dark" };

interface GallerySvgProps {
  /** Left edge of the first door, the floor line, and the width of one bilik. */
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly from: number;
  readonly to: number;
  readonly stateOf: (d: number) => DoorState;
  readonly title?: string;
  /** Draw the staircase under door 0. */
  readonly hasStair?: boolean;
  /** Fade both ends, as the row runs on into the mist. */
  readonly hasMist?: boolean;
}

const badgeColor = (s: DoorState) =>
  match(s)
    .with({ kind: "lit" }, () => HUE.gold)
    .with({ kind: "late" }, () => HUE.warn)
    .otherwise(() => HUE.muted);

/** X of the centre of door d. */
export const doorX = (x: number, cell: number, from: number, d: number) => round(x + (d - from) * cell + cell / 2, 2);

/** A stretch of the longhouse gallery: one bilik door per number, its turn badge above, its number below. */
export function GallerySvg({ x, y, cell, from, to, stateOf, title, hasStair = false, hasMist = true }: GallerySvgProps) {
  const doors = range(from, to + 1);
  const w = doors.length * cell;
  const dw = round(cell * 0.62, 2);
  const dh = round(cell * 1.05, 2);
  const galleryTitle = title ? <text x={x} y={y - dh - 34} fill={HUE.gold} fontSize="16" fontWeight="bold">{title}</text> : null;
  const leftMist = hasMist ? <rect x={x - 16} y={y - dh - 30} width={cell * 1.2} height={dh + 60} fill="url(#enm-mist-l)" /> : null;
  const rightMist = hasMist ? <rect x={x + w + 16 - cell * 1.2} y={y - dh - 30} width={cell * 1.2} height={dh + 60} fill="url(#enm-mist-r)" /> : null;
  const doorCells = map(doors, (d) => {
    const cx = doorX(x, cell, from, d);
    const s = stateOf(d);
    const isLit = s.kind === "lit";
    const p = s.kind === "lit" || s.kind === "late" ? s.p : 1;
    const doorFill = d === 0 ? "#8F3B2A" : HUE.door;
    const doorStroke = isLit ? HUE.gold : HUE.frame;
    const doorStrokeWidth = isLit ? 3 : 2;
    const lampFill = isLit ? HUE.gold : "#4a3a2a";
    const lampOpacity = isLit ? 0.4 + 0.6 * p : 1;
    const doorBadge = s.kind !== "dark" ? <text x={cx} y={y - dh - 16} textAnchor="middle" fill={badgeColor(s)} fontSize="13" fontWeight="bold" opacity={p}>{s.badge}</text> : null;
    return (
      <g key={d}>
        <rect x={cx - dw / 2} y={y - dh} width={dw} height={dh} rx="3" fill={doorFill} stroke={doorStroke} strokeWidth={doorStrokeWidth} />
        <circle cx={cx} cy={y - dh - 6} r={4} fill={lampFill} opacity={lampOpacity} />
        <text x={cx} y={y + 22} textAnchor="middle" fill={HUE.ink} fontSize="13" fontWeight="bold">{d}</text>
        {doorBadge}
      </g>
    );
  });
  const stairRails = hasStair ? <path d={`M${doorX(x, cell, from, 0) - 8} ${y + 6} l-10 34 M${doorX(x, cell, from, 0) + 8} ${y + 6} l10 34 M${doorX(x, cell, from, 0) - 12} ${y + 18} h24 M${doorX(x, cell, from, 0) - 15} ${y + 30} h30`} stroke={HUE.ulin} strokeWidth="3" /> : null;
  return (
    <g>
      {galleryTitle}
      <rect x={x - 10} y={y - dh - 8} width={w + 20} height={dh + 8} fill={HUE.wall} opacity={0.9} />
      <rect x={x - 14} y={y} width={w + 28} height={6} fill={HUE.ulin} />
      {leftMist}
      {rightMist}
      {doorCells}
      {stairRails}
    </g>
  );
}

/** Gradients for the misty ends of a gallery (put once per svg). */
export function MistDefs() {
  return (
    <defs>
      <linearGradient id="enm-mist-l" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#0f1d1a" stopOpacity="1" />
        <stop offset="1" stopColor="#0f1d1a" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="enm-mist-r" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#0f1d1a" stopOpacity="0" />
        <stop offset="1" stopColor="#0f1d1a" stopOpacity="1" />
      </linearGradient>
    </defs>
  );
}

/** Tingang as a small figure standing at (x, y). */
export function RunnerSvg({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${round(x, 2)}, ${round(y, 2)})`}>
      <circle cx={0} cy={-30} r={6} fill="#B5835A" />
      <rect x={-6} y={-24} width={12} height={14} rx="3" fill="#2F6F8F" />
      <path d="M-3 -10 l-3 10 M3 -10 l3 10" stroke="#2B2B33" strokeWidth="3" />
    </g>
  );
}
