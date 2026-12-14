"use client";

import React, { useId } from "react";
import { findIndex, map, max } from "lodash-es";
import { match } from "ts-pattern";
import type { Assignment } from "./fnk-kind-math";
import type { ChainSets, Leg } from "./chn-chain-math";

export type ChainColumn = "a" | "b" | "c";

interface ChnChainDiagramProps {
  sets: ChainSets;
  f: Assignment;
  g: Assignment;
  /** KaTeX-free letters drawn on the picture. */
  labels: { a: string; b: string; c: string; f: string; g: string };
  /** The walk shown in gold, if any. */
  traced?: Leg | null;
  /** Which arrows are being redrawn (the other function is drawn fainter). */
  editing?: "f" | "g";
  selected?: { column: ChainColumn; id: string } | null;
  onNode?: (column: ChainColumn, id: string) => void;
}

const W = 420;
const X: Record<ChainColumn, number> = { a: 70, b: 210, c: 350 };
const TOP = 62;
const GAP = 48;
const R = 16;
const HUE = { f: "var(--accent-secondary)", g: "var(--accent-primary)", gold: "var(--accent-gold)", ink: "var(--ink-secondary)" };

/** Three ovals A, B, C side by side: the arrows of f between the first two, of g between the last two. */
export function ChnChainDiagram({ sets, f, g, labels, traced = null, editing, selected = null, onNode }: ChnChainDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const rows = max([sets.a.length, sets.b.length, sets.c.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 44;
  const yOf = (col: ChainColumn, id: string) => {
    const list = sets[col];
    return TOP + ((rows - list.length) * GAP) / 2 + findIndex(list, (m) => m === id) * GAP;
  };
  const onTrace = (fn: "f" | "g", from: string) =>
    traced !== null && match(fn).with("f", () => traced.x === from).otherwise(() => traced.y === from);
  const arrow = (fn: "f" | "g", from: string, to: string, cols: [ChainColumn, ChainColumn]) => {
    const [x1, x2] = [X[cols[0]] + R + 2, X[cols[1]] - R - 6];
    const [y1, y2] = [yOf(cols[0], from), yOf(cols[1], to)];
    const lit = onTrace(fn, from);
    const faint = editing !== undefined && editing !== fn && !lit;
    return (
      <path key={`${fn}-${from}`} d={`M${x1} ${y1} C${x1 + 50} ${y1} ${x2 - 50} ${y2} ${x2} ${y2}`} stroke={lit ? HUE.gold : HUE[fn]}
        strokeWidth={lit ? 3.4 : 2.2} opacity={faint ? 0.4 : 1} markerEnd={`url(#${uid}-${lit ? "gold" : fn})`} fill="none" />
    );
  };
  const press = (col: ChainColumn, id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNode?.(col, id);
  };
  const node = (col: ChainColumn, id: string) => {
    const cy = yOf(col, id);
    const picked = selected?.column === col && selected.id === id;
    const lit = traced !== null && traced[match(col).with("a", () => "x" as const).with("b", () => "y" as const).otherwise(() => "z" as const)] === id;
    const stroke = picked || lit ? HUE.gold : HUE.ink;
    return (
      <g key={`${col}-${id}`} role={onNode ? "button" : undefined} tabIndex={onNode ? 0 : undefined} aria-label={id}
        className={onNode ? "cursor-pointer outline-none" : "outline-none"} onClick={() => onNode?.(col, id)} onKeyDown={onNode ? press(col, id) : undefined}>
        <circle cx={X[col]} cy={cy} r={R + 5} fill={picked ? HUE.gold : "transparent"} opacity={0.35} />
        <circle cx={X[col]} cy={cy} r={R} fill={lit ? "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))" : "var(--bg-surface)"} stroke={stroke} strokeWidth={2.4} />
        <text x={X[col]} y={cy + 5.5} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink-primary)">{id}</text>
      </g>
    );
  };
  const oval = (col: ChainColumn) => (
    <ellipse cx={X[col]} cy={TOP + ((rows - 1) * GAP) / 2} rx={34} ry={(Math.max(sets[col].length, 1) * GAP) / 2 + 8} stroke={HUE.ink} strokeWidth={1.4} opacity={0.6} />
  );

  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="h-auto w-full select-none" fill="none">
      <defs>
        {map(["f", "g", "gold"] as const, (k) => (
          <marker key={k} id={`${uid}-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={HUE[k]} />
          </marker>
        ))}
      </defs>
      {map(["a", "b", "c"] as const, (col) => (
        <text key={`t-${col}`} x={X[col]} y={22} textAnchor="middle" fontSize="17" fontWeight="700" fontStyle="italic" fill="var(--ink-primary)">{labels[col]}</text>
      ))}
      <text x={(X.a + X.b) / 2} y={22} textAnchor="middle" fontSize="16" fontWeight="700" fontStyle="italic" fill={HUE.f}>{labels.f}</text>
      <text x={(X.b + X.c) / 2} y={22} textAnchor="middle" fontSize="16" fontWeight="700" fontStyle="italic" fill={HUE.g}>{labels.g}</text>
      {oval("a")}
      {oval("b")}
      {oval("c")}
      {map(sets.a, (x) => (f[x] !== undefined ? arrow("f", x, f[x], ["a", "b"]) : null))}
      {map(sets.b, (y) => (g[y] !== undefined ? arrow("g", y, g[y], ["b", "c"]) : null))}
      {map(sets.a, (id) => node("a", id))}
      {map(sets.b, (id) => node("b", id))}
      {map(sets.c, (id) => node("c", id))}
    </svg>
  );
}
