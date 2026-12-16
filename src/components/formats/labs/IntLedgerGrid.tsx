"use client";

import React from "react";
import { findIndex, flatMap, head, isEqual, last, map, range, round, some } from "lodash-es";
import type { IntSlip } from "@/data/schema/integers-lab";
import { boxInWindow, pairText, sameBox, slip } from "./int-math";
import { int } from "./IntegersLabs.styles";

interface IntLedgerGridProps {
  size: number;
  picks: IntSlip[];
  names: string[];
  hovered: IntSlip | null;
  axisMasuk: string;
  axisKeluar: string;
  moreMark: string;
  onPick: (s: IntSlip) => void;
  onHover: (s: IntSlip | null) => void;
}

const CELL = 38;
const PAD = { l: 56, r: 50, t: 46, b: 58 };
/** Colours of picks A, B, C, and the ink on top of each. */
export const PICK_FILL = ["var(--accent-primary)", "var(--accent-secondary)", "var(--accent-gold)"];
const PICK_INK = ["#ffffff", "#ffffff", "#1f1610"];
const INK = "var(--ink-secondary)";
const MUTED = "var(--ink-muted)";
/** How far (in cells) the dashed "goes on" arrow reaches past the window's edge. */
const REACH = 0.95;

/** A class line: from its simplest slip (on an axis) to the window's edge, then dashed past it with an arrow. */
function ClassLine({ s, size, i, x, y, faint = false, more }: { s: IntSlip; size: number; i: number; x: (m: number) => number; y: (k: number) => number; faint?: boolean; more: string }) {
  const members = boxInWindow(s, size);
  const a = head(members);
  const b = last(members);
  if (!a || !b) return null;
  const o = faint ? 0 : (i - 1) * 2.8;
  const color = faint ? MUTED : PICK_FILL[i];
  const ex = x(b.masuk) + REACH * CELL;
  const ey = y(b.keluar) - REACH * CELL;
  return (
    <g opacity={faint ? 0.55 : 1} transform={`translate(${o} ${o})`}>
      <line x1={x(a.masuk)} y1={y(a.keluar)} x2={x(b.masuk)} y2={y(b.keluar)} stroke={color} strokeWidth={faint ? 3 : 5} strokeLinecap="round" />
      {!faint && (
        <>
          <line x1={x(b.masuk)} y1={y(b.keluar)} x2={ex} y2={ey} stroke={color} strokeWidth="3" strokeDasharray="5 5" markerEnd={`url(#intMore${i})`} />
          <text x={ex + 4} y={ey + 6} fontSize="16" fontWeight="bold" fill={color}>{more}</text>
          <circle cx={x(a.masuk)} cy={y(a.keluar)} r={17} fill="none" stroke={INK} strokeWidth="2" />
        </>
      )}
    </g>
  );
}

/**
 * Juragan Haris's ledger board: the quarter-plane ℕ² of slips ⟨masuk, keluar⟩, masuk running right and keluar
 * running up from 0. A box (equivalence class) is a diagonal line: it starts at its simplest slip on an axis and
 * runs up and to the right for ever, so the window cuts it off and an arrow shows it going on.
 */
export function IntLedgerGrid({ size, picks, names, hovered, axisMasuk, axisKeluar, moreMark, onPick, onHover }: IntLedgerGridProps) {
  const x = (m: number) => PAD.l + m * CELL + CELL / 2;
  const y = (k: number) => PAD.t + (size - 1 - k) * CELL + CELL / 2;
  const w = PAD.l + size * CELL + PAD.r;
  const h = PAD.t + size * CELL + PAD.b;
  const cells = flatMap(range(size), (k) => map(range(size), (m) => slip(m, k)));
  const showHover = hovered !== null && !some(picks, (p) => sameBox(p, hovered));

  return (
    <div className={int.board()}>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label={`${axisMasuk} · ${axisKeluar}`}>
        <defs>
          {map(PICK_FILL, (fill, i) => (
            <marker key={i} id={`intMore${i}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" fill={fill} />
            </marker>
          ))}
        </defs>
        <rect x={PAD.l} y={PAD.t} width={size * CELL} height={size * CELL} rx={8} fill="none" stroke={MUTED} strokeWidth="1.2" strokeDasharray="3 4" />
        {map(range(size), (n) => (
          <g key={`ax${n}`} fill={INK} fontSize="16" fontWeight="bold" textAnchor="middle">
            <text x={x(n)} y={PAD.t + size * CELL + 22}>{n}</text>
            <text x={PAD.l - 20} y={y(n) + 6}>{n}</text>
          </g>
        ))}
        <text x={PAD.l + size * CELL} y={h - 8} textAnchor="end" fontSize="15" fontWeight="bold" fill={INK}>{axisMasuk}</text>
        <text x={16} y={PAD.t + (size * CELL) / 2} transform={`rotate(-90 16 ${PAD.t + (size * CELL) / 2})`} textAnchor="middle" fontSize="15" fontWeight="bold" fill={INK}>{axisKeluar}</text>
        {showHover && hovered && <ClassLine s={hovered} size={size} i={0} x={x} y={y} faint more={moreMark} />}
        {map(picks, (p, i) => <ClassLine key={`line${i}`} s={p} size={size} i={i} x={x} y={y} more={moreMark} />)}
        {map(cells, (c) => {
          const at = findIndex(picks, (p) => isEqual(p, c));
          const lit = findIndex(picks, (p) => sameBox(p, c));
          const fill = at >= 0 ? PICK_FILL[at] : lit >= 0 ? PICK_FILL[lit] : "var(--bg-surface)";
          return (
            <g key={`${c.masuk}-${c.keluar}`} className={int.cellHit()} onClick={() => onPick(c)} onMouseEnter={() => onHover(c)} onMouseLeave={() => onHover(null)}>
              <title>{pairText(c)}</title>
              <rect x={x(c.masuk) - CELL / 2} y={y(c.keluar) - CELL / 2} width={CELL} height={CELL} fill="transparent" />
              <circle className="slip" cx={x(c.masuk)} cy={y(c.keluar)} r={at >= 0 ? 13 : 8.5} fill={fill} fillOpacity={at >= 0 ? 1 : lit >= 0 ? 0.6 : 1} stroke={at >= 0 ? INK : MUTED} strokeWidth="1.5" />
              {at >= 0 && (
                <text x={x(c.masuk)} y={round(y(c.keluar) + 5.5, 2)} textAnchor="middle" fontSize="16" fontWeight="bold" fill={PICK_INK[at]} pointerEvents="none">{names[at]}</text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
