"use client";

import React from "react";
import { findIndex, includes, map, max, some } from "lodash-es";
import type { EquLink } from "@/data/schema/equinumerosity-lab";
import type { MatchReport } from "./equ-math";
import { equ } from "./EquinumerosityLabs.styles";

export interface RowMember {
  id: string;
  text: string;
}

interface EquMatchRowsProps {
  left: RowMember[];
  right: RowMember[];
  links: EquLink[];
  report: Pick<MatchReport, "missing" | "doubled" | "shared" | "idle">;
  leftCaption: string;
  rightCaption: string;
  chosen?: string | null;
  /** Links whose plate lies off the drawn row: the plate's text, and whether it lies to the left. */
  stubs?: { from: string; text: string; leftward: boolean }[];
  /** Endless rows: "…" after the left row, after the right row, and before it too (ℤ). */
  endless?: { left: boolean; right: boolean; rightBefore: boolean };
  moreMark?: string;
  onLeft?: (id: string) => void;
  onRight?: (id: string) => void;
}

const PAD = 34;
const TOP = 62;
const BOTTOM = 180;
const H = 240;
const TEAL = "var(--accent-secondary)";
const CORAL = "var(--accent-primary)";
const INK = "var(--ink-primary)";
const MUTED = "var(--ink-muted)";

const keyDown = (fn?: () => void) => (e: React.KeyboardEvent) => {
  if (fn && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    fn();
  }
};

/** Two rows on the mat: diners above, plates below, and a cord for every link. Never a count, only cords. */
export function EquMatchRows(p: EquMatchRowsProps) {
  const longest = max(map([...p.left, ...p.right], (m) => m.text.length)) ?? 2;
  const col = Math.max(58, Math.min(104, 20 + longest * 8.5));
  const cols = Math.max(p.left.length, p.right.length);
  const W = cols * col + 2 * PAD;
  const xOf = (n: number, i: number) => PAD + (cols - n) * (col / 2) + (i + 0.5) * col;
  const lx = (id: string) => xOf(p.left.length, findIndex(p.left, { id }));
  const rx = (id: string) => xOf(p.right.length, findIndex(p.right, { id }));
  const bad = (l: EquLink) => includes(p.report.doubled, l.from) || some(p.report.shared, { to: l.to });
  const shown = (l: EquLink) => findIndex(p.left, { id: l.from }) >= 0 && findIndex(p.right, { id: l.to }) >= 0;
  const more = p.moreMark ?? "…";

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={equ.svg()} style={{ minWidth: Math.round(W * 0.85) }} role="group">
      <text x={8} y={16} fontSize="13" fontWeight="bold" fill={MUTED}>{p.leftCaption}</text>
      <text x={8} y={H - 6} fontSize="13" fontWeight="bold" fill={MUTED}>{p.rightCaption}</text>
      {map(p.links, (l) =>
        shown(l) ? (
          <line key={`${l.from}>${l.to}`} x1={lx(l.from)} y1={TOP + 22} x2={rx(l.to)} y2={BOTTOM - 14} stroke={bad(l) ? CORAL : TEAL} strokeWidth="3" strokeLinecap="round" />
        ) : null
      )}
      {map(p.stubs ?? [], (s) => {
        const x = lx(s.from);
        const tx = x + (s.leftward ? -0.55 : 0.55) * col;
        return (
          <g key={`stub-${s.from}`}>
            <line x1={x} y1={TOP + 22} x2={tx} y2={BOTTOM - 52} stroke={TEAL} strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
            <text x={tx} y={BOTTOM - 36} textAnchor="middle" fontSize="15" fontWeight="bold" fill={TEAL}>{s.text}</text>
          </g>
        );
      })}
      {map(p.left, (m, i) => {
        const x = xOf(p.left.length, i);
        const lonely = includes(p.report.missing, m.id) || includes(p.report.doubled, m.id);
        const act = p.onLeft ? () => p.onLeft?.(m.id) : undefined;
        return (
          <g key={m.id} className={act ? equ.node() : undefined} onClick={act} onKeyDown={keyDown(act)} tabIndex={act ? 0 : undefined} role={act ? "button" : undefined} aria-label={m.text}>
            <circle className="equ-ring" cx={x} cy={TOP} r={23} fill="none" stroke="var(--accent-gold)" strokeWidth="3" opacity={p.chosen === m.id ? 1 : 0} />
            <circle cx={x} cy={TOP} r={17} fill="#b5553a" stroke={lonely ? CORAL : INK} strokeWidth={lonely ? 3 : 1.5} strokeDasharray={lonely ? "4 3" : undefined} />
            <circle cx={x} cy={TOP - 6} r={6} fill="#f3d9b5" />
            <text x={x} y={TOP - 26} textAnchor="middle" fontSize="15" fontWeight="bold" fill={INK}>{m.text}</text>
          </g>
        );
      })}
      {map(p.right, (m, i) => {
        const x = xOf(p.right.length, i);
        const idle = includes(p.report.idle, m.id);
        const act = p.onRight ? () => p.onRight?.(m.id) : undefined;
        return (
          <g key={m.id} className={act ? equ.node() : undefined} onClick={act} onKeyDown={keyDown(act)} tabIndex={act ? 0 : undefined} role={act ? "button" : undefined} aria-label={m.text}>
            <ellipse className="equ-ring" cx={x} cy={BOTTOM} rx={27} ry={15} fill="none" stroke="var(--accent-gold)" strokeWidth="3" opacity={0} />
            <ellipse cx={x} cy={BOTTOM} rx={21} ry={10} fill="#fbf6ec" stroke={idle ? CORAL : INK} strokeWidth={idle ? 3 : 1.5} strokeDasharray={idle ? "4 3" : undefined} />
            <ellipse cx={x} cy={BOTTOM} rx={12} ry={5} fill="none" stroke="#c9a46a" strokeWidth="1.5" />
            <text x={x} y={BOTTOM + 30} textAnchor="middle" fontSize="15" fontWeight="bold" fill={INK}>{m.text}</text>
          </g>
        );
      })}
      {p.endless?.left && <text x={W - 14} y={TOP + 6} textAnchor="middle" fontSize="20" fontWeight="bold" fill={MUTED}>{more}</text>}
      {p.endless?.right && <text x={W - 14} y={BOTTOM + 6} textAnchor="middle" fontSize="20" fontWeight="bold" fill={MUTED}>{more}</text>}
      {p.endless?.rightBefore && <text x={14} y={BOTTOM + 6} textAnchor="middle" fontSize="20" fontWeight="bold" fill={MUTED}>{more}</text>}
    </svg>
  );
}
