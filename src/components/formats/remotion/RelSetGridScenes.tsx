"use client";

import React from "react";
import { flatMap, map, range, split, trim } from "lodash-es";
import { match } from "ts-pattern";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CORAL = "#F06449";
const TEAL = "#49B6C6";
const GOLD = "#EBC163";
const INK = "#F6F0E4";
const CELL_W = 92;
const CELL_H = 54;
const X0 = 170;
const Y0 = 58;

const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

interface CellLook {
  readonly fill: string;
  readonly stroke: string;
  readonly opacity: number;
}

/** A × A as a matrix of pairs, with the "and so on" dots of ℕ² along the edges. */
function PairMatrix({ setA, corner, look }: { readonly setA: string[]; readonly corner: string; readonly look: (i: number, j: number) => CellLook }) {
  const n = setA.length;
  const cells = flatMap(range(n), (i) => map(range(n), (j) => ({ i, j })));
  const columnHeads = map(setA, (a, k) => (
    <g key={`h-${a}`}>
      <text x={X0 + k * CELL_W + CELL_W / 2} y={Y0 - 16} textAnchor="middle" fill={TEAL} fontSize="19" fontWeight="bold">{a}</text>
      <text x={X0 - 22} y={Y0 + k * CELL_H + CELL_H / 2 + 7} textAnchor="middle" fill={CORAL} fontSize="19" fontWeight="bold">{a}</text>
    </g>
  ));
  const matrixCells = map(cells, ({ i, j }) => {
    const l = look(i, j);
    const cellWeight = i === j ? "bold" : "normal";
    return (
      <g key={`${i}-${j}`} opacity={l.opacity}>
        <rect x={X0 + j * CELL_W + 4} y={Y0 + i * CELL_H + 4} width={CELL_W - 8} height={CELL_H - 8} rx="12" fill={l.fill} stroke={l.stroke} strokeWidth="2" />
        <text x={X0 + j * CELL_W + CELL_W / 2} y={Y0 + i * CELL_H + CELL_H / 2 + 7} textAnchor="middle" fill={INK} fontSize="19" fontWeight={cellWeight}>
          {`⟨${setA[i]}, ${setA[j]}⟩`}
        </text>
      </g>
    );
  });
  return (
    <g>
      <text x={X0 - 52} y={Y0 - 22} textAnchor="middle" fill={GOLD} fontSize="14" fontWeight="bold">{corner}</text>
      {columnHeads}
      {matrixCells}
      <text x={X0 + n * CELL_W + 18} y={Y0 + CELL_H / 2 + 7} fill="rgba(246,240,228,0.55)" fontSize="22">…</text>
      <text x={X0 + CELL_W / 2} y={Y0 + n * CELL_H + 22} textAnchor="middle" fill="rgba(246,240,228,0.55)" fontSize="22">⋮</text>
      <text x={X0 + n * CELL_W + 18} y={Y0 + n * CELL_H + 22} fill="rgba(246,240,228,0.55)" fontSize="22">⋱</text>
    </g>
  );
}

function Tag({ text, color, y = 160 }: { readonly text: string | undefined; readonly color: string; readonly y?: number }) {
  return (
    <g transform={`translate(${X0 + 4 * CELL_W + 56}, ${y})`}>
      <rect x="0" y="-26" width="236" height="44" rx="16" fill="rgba(15,23,42,0.75)" stroke={color} strokeWidth="2" />
      <text x="118" y="3" textAnchor="middle" fill={color} fontSize="17" fontWeight="bold">{text}</text>
    </g>
  );
}

const idle: CellLook = { fill: "rgba(255,255,255,0.04)", stroke: "rgba(255,255,255,0.22)", opacity: 1 };
/** Fill with the colour at a two-digit hex alpha, e.g. `dyed(GOLD, "55")`. */
const dyed = (color: string, alphaHex: string): CellLook => ({ fill: `${color}${alphaHex}`, stroke: color, opacity: 1 });

/** Babak 2: the pairs of A² appear cell by cell, then the diagonal lights up as the identity relation. */
export function RelSetMatrixScene({ frame, t }: ActProps) {
  const setA = parseList(t.setA);
  const n = setA.length;
  const shown = Math.floor((frame - 6) / 4);
  const isDiagonalDyed = frame > 74;
  const look = (i: number, j: number): CellLook =>
    match({ isPending: i * n + j > shown, isDyed: isDiagonalDyed && i === j })
      .with({ isPending: true }, () => ({ ...idle, opacity: 0.12 }))
      .with({ isDyed: true }, () => dyed(GOLD, "55"))
      .otherwise(() => idle);
  const diagonalTag = isDiagonalDyed ? <Tag text={t.idLabel} color={GOLD} y={190} /> : null;
  return (
    <svg viewBox="0 0 860 330" style={FULL_SIZE}>
      <PairMatrix setA={setA} corner={t.cornerLabel ?? ""} look={look} />
      <Tag text={t.gridTag} color={TEAL} y={110} />
      {diagonalTag}
    </svg>
  );
}

type Phase = "less" | "greater" | "leq" | "geq";

/** Babak 3: above the diagonal is L (<), below is G (>), and adding the diagonal gives K (≤) and H (≥). */
export function RelSetRegionScene({ frame, t }: ActProps) {
  const setA = parseList(t.setA);
  const phases: Phase[] = ["less", "greater", "leq", "geq"];
  const phase = phases[Math.min(3, Math.floor(frame / 27.5))];
  const view = match(phase)
    .with("less", () => ({ test: (i: number, j: number) => i < j, color: CORAL, label: t.lessLabel }))
    .with("greater", () => ({ test: (i: number, j: number) => i > j, color: TEAL, label: t.greaterLabel }))
    .with("leq", () => ({ test: (i: number, j: number) => i <= j, color: CORAL, label: t.leqLabel }))
    .with("geq", () => ({ test: (i: number, j: number) => i >= j, color: TEAL, label: t.geqLabel }))
    .exhaustive();
  const look = (i: number, j: number): CellLook =>
    match({ isInRegion: view.test(i, j), isDiagonal: i === j })
      .with({ isInRegion: false }, () => ({ ...idle, opacity: 0.45 }))
      .with({ isDiagonal: true }, () => dyed(GOLD, "66"))
      .otherwise(() => dyed(view.color, "70"));
  return (
    <svg viewBox="0 0 860 330" style={FULL_SIZE}>
      <PairMatrix setA={setA} corner={t.cornerLabel ?? ""} look={look} />
      <Tag text={view.label} color={view.color} y={150} />
    </svg>
  );
}
