"use client";

import React from "react";
import { filter, findIndex, includes, map, max, some } from "lodash-es";
import type { EquLink } from "@/data/schema/equinumerosity-lab";
import type { MatchReport } from "./equ-math";
import { equ } from "./EquinumerosityLabs.styles";

export interface RowMember {
  readonly id: string;
  readonly text: string;
}

interface EquMatchRowsProps {
  readonly left: RowMember[];
  readonly right: RowMember[];
  readonly links: EquLink[];
  readonly report: Pick<MatchReport, "missing" | "doubled" | "shared" | "idle">;
  readonly leftCaption: string;
  readonly rightCaption: string;
  readonly chosen?: string | null;
  /** Links whose plate lies off the drawn row: the plate's text, and whether it lies to the left. */
  readonly stubs?: { from: string; text: string; isLeftward: boolean }[];
  /** Endless rows: "…" after the left row, after the right row, and before it too (ℤ). */
  readonly endless?: { isLeft: boolean; isRight: boolean; isRightBefore: boolean };
  readonly moreMark?: string;
  readonly onLeft?: (id: string) => void;
  readonly onRight?: (id: string) => void;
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
  const longest = max(map([...p.left, ...p.right], ({ text }) => text.length)) ?? 2;
  const col = Math.max(58, Math.min(104, 20 + longest * 8.5));
  const cols = Math.max(p.left.length, p.right.length);
  const W = cols * col + 2 * PAD;
  const xOf = (n: number, i: number) => PAD + (cols - n) * (col / 2) + (i + 0.5) * col;
  const lx = (id: string) => xOf(p.left.length, findIndex(p.left, { id }));
  const rx = (id: string) => xOf(p.right.length, findIndex(p.right, { id }));
  const bad = ({ from, to }: EquLink) => includes(p.report.doubled, from) || some(p.report.shared, { to });
  const shown = ({ from, to }: EquLink) => findIndex(p.left, { id: from }) >= 0 && findIndex(p.right, { id: to }) >= 0;
  const more = p.moreMark ?? "…";

  const svgStyle: React.CSSProperties = { minWidth: Math.round(W * 0.85) };
  const linkLines = map(filter(p.links, shown), (l) => {
    const linkStroke = bad(l) ? CORAL : TEAL;
    return <line key={`${l.from}>${l.to}`} x1={lx(l.from)} y1={TOP + 22} x2={rx(l.to)} y2={BOTTOM - 14} stroke={linkStroke} strokeWidth="3" strokeLinecap="round" />;
  });
  const stubLines = map(p.stubs ?? [], ({ from, isLeftward, text }) => {
    const x = lx(from);
    const tx = x + (isLeftward ? -0.55 : 0.55) * col;
    return (
      <g key={`stub-${from}`}>
        <line x1={x} y1={TOP + 22} x2={tx} y2={BOTTOM - 52} stroke={TEAL} strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
        <text x={tx} y={BOTTOM - 36} textAnchor="middle" fontSize="15" fontWeight="bold" fill={TEAL}>{text}</text>
      </g>
    );
  });
  const leftMarks = map(p.left, ({ id, text }, i) => {
    const x = xOf(p.left.length, i);
    const isLonely = includes(p.report.missing, id) || includes(p.report.doubled, id);
    const act = p.onLeft ? () => p.onLeft?.(id) : undefined;
    const nodeClassName = act ? equ.node() : undefined;
    const nodeTabIndex = act ? 0 : undefined;
    const nodeRole = act ? "button" : undefined;
    const chosenOpacity = p.chosen === id ? 1 : 0;
    const dinerStroke = isLonely ? CORAL : INK;
    const dinerStrokeWidth = isLonely ? 3 : 1.5;
    const dinerDash = isLonely ? "4 3" : undefined;
    return (
      <g key={id} className={nodeClassName} onClick={act} onKeyDown={keyDown(act)} tabIndex={nodeTabIndex} role={nodeRole} aria-label={text}>
        <circle className="equ-ring" cx={x} cy={TOP} r={23} fill="none" stroke="var(--accent-gold)" strokeWidth="3" opacity={chosenOpacity} />
        <circle cx={x} cy={TOP} r={17} fill="#b5553a" stroke={dinerStroke} strokeWidth={dinerStrokeWidth} strokeDasharray={dinerDash} />
        <circle cx={x} cy={TOP - 6} r={6} fill="#f3d9b5" />
        <text x={x} y={TOP - 26} textAnchor="middle" fontSize="15" fontWeight="bold" fill={INK}>{text}</text>
      </g>
    );
  });
  const rightMarks = map(p.right, ({ id, text }, i) => {
    const x = xOf(p.right.length, i);
    const isIdle = includes(p.report.idle, id);
    const act = p.onRight ? () => p.onRight?.(id) : undefined;
    const nodeClassName = act ? equ.node() : undefined;
    const nodeTabIndex = act ? 0 : undefined;
    const nodeRole = act ? "button" : undefined;
    const plateStroke = isIdle ? CORAL : INK;
    const plateStrokeWidth = isIdle ? 3 : 1.5;
    const plateDash = isIdle ? "4 3" : undefined;
    return (
      <g key={id} className={nodeClassName} onClick={act} onKeyDown={keyDown(act)} tabIndex={nodeTabIndex} role={nodeRole} aria-label={text}>
        <ellipse className="equ-ring" cx={x} cy={BOTTOM} rx={27} ry={15} fill="none" stroke="var(--accent-gold)" strokeWidth="3" opacity={0} />
        <ellipse cx={x} cy={BOTTOM} rx={21} ry={10} fill="#fbf6ec" stroke={plateStroke} strokeWidth={plateStrokeWidth} strokeDasharray={plateDash} />
        <ellipse cx={x} cy={BOTTOM} rx={12} ry={5} fill="none" stroke="#c9a46a" strokeWidth="1.5" />
        <text x={x} y={BOTTOM + 30} textAnchor="middle" fontSize="15" fontWeight="bold" fill={INK}>{text}</text>
      </g>
    );
  });
  const leftDots = p.endless?.isLeft ? <text x={W - 14} y={TOP + 6} textAnchor="middle" fontSize="20" fontWeight="bold" fill={MUTED}>{more}</text> : null;
  const rightDots = p.endless?.isRight ? <text x={W - 14} y={BOTTOM + 6} textAnchor="middle" fontSize="20" fontWeight="bold" fill={MUTED}>{more}</text> : null;
  const beforeDots = p.endless?.isRightBefore ? <text x={14} y={BOTTOM + 6} textAnchor="middle" fontSize="20" fontWeight="bold" fill={MUTED}>{more}</text> : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={equ.svg()} style={svgStyle} role="group">
      <text x={8} y={16} fontSize="13" fontWeight="bold" fill={MUTED}>{p.leftCaption}</text>
      <text x={8} y={H - 6} fontSize="13" fontWeight="bold" fill={MUTED}>{p.rightCaption}</text>
      {linkLines}
      {stubLines}
      {leftMarks}
      {rightMarks}
      {leftDots}
      {rightDots}
      {beforeDots}
    </svg>
  );
}
