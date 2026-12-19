"use client";

import React, { useId } from "react";
import { findIndex, map, max } from "lodash-es";
import { match } from "ts-pattern";
import type { Assignment } from "./fnk-kind-math";
import type { ChainSets, Leg } from "./chn-chain-math";

export type ChainColumn = "a" | "b" | "c";

interface ChnChainDiagramProps {
  readonly sets: ChainSets;
  readonly f: Assignment;
  readonly g: Assignment;
  /** KaTeX-free letters drawn on the picture. */
  readonly labels: { a: string; b: string; c: string; f: string; g: string };
  /** The walk shown in gold, if any. */
  readonly traced?: Leg | null;
  /** Which arrows are being redrawn (the other function is drawn fainter). */
  readonly editing?: "f" | "g";
  readonly selected?: { column: ChainColumn; id: string } | null;
  readonly onNode?: (column: ChainColumn, id: string) => void;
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
    const isLit = onTrace(fn, from);
    const isFaint = editing !== undefined && editing !== fn && !isLit;
    const legStroke = isLit ? HUE.gold : HUE[fn];
    const legWidth = isLit ? 3.4 : 2.2;
    const legOpacity = isFaint ? 0.4 : 1;
    const legHead = `url(#${uid}-${isLit ? "gold" : fn})`;
    return (
      <path key={`${fn}-${from}`} d={`M${x1} ${y1} C${x1 + 50} ${y1} ${x2 - 50} ${y2} ${x2} ${y2}`} stroke={legStroke}
        strokeWidth={legWidth} opacity={legOpacity} markerEnd={legHead} fill="none" />
    );
  };
  const press = (col: ChainColumn, id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNode?.(col, id);
  };
  const node = (col: ChainColumn, id: string) => {
    const cy = yOf(col, id);
    const isPicked = selected?.column === col && selected.id === id;
    const isLit = traced !== null && traced[match(col).with("a", () => "x" as const).with("b", () => "y" as const).otherwise(() => "z" as const)] === id;
    const stroke = isPicked || isLit ? HUE.gold : HUE.ink;
    const nodeRole = onNode ? "button" : undefined;
    const nodeTabIndex = onNode ? 0 : undefined;
    const nodeClassName = onNode ? "cursor-pointer outline-none" : "outline-none";
    const clickNode = () => onNode?.(col, id);
    const pressNode = onNode ? press(col, id) : undefined;
    const haloFill = isPicked ? HUE.gold : "transparent";
    const nodeFill = isLit ? "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))" : "var(--bg-surface)";
    return (
      <g key={`${col}-${id}`} role={nodeRole} tabIndex={nodeTabIndex} aria-label={id}
        className={nodeClassName} onClick={clickNode} onKeyDown={pressNode}>
        <circle cx={X[col]} cy={cy} r={R + 5} fill={haloFill} opacity={0.35} />
        <circle cx={X[col]} cy={cy} r={R} fill={nodeFill} stroke={stroke} strokeWidth={2.4} />
        <text x={X[col]} y={cy + 5.5} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink-primary)">{id}</text>
      </g>
    );
  };
  const oval = (col: ChainColumn) => (
    <ellipse cx={X[col]} cy={TOP + ((rows - 1) * GAP) / 2} rx={34} ry={(Math.max(sets[col].length, 1) * GAP) / 2 + 8} stroke={HUE.ink} strokeWidth={1.4} opacity={0.6} />
  );

  const arrowHeads = map(["f", "g", "gold"] as const, (k) => (
    <marker key={k} id={`${uid}-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={HUE[k]} />
    </marker>
  ));
  const columnNames = map(["a", "b", "c"] as const, (col) => (
    <text key={`t-${col}`} x={X[col]} y={22} textAnchor="middle" fontSize="17" fontWeight="700" fontStyle="italic" fill="var(--ink-primary)">{labels[col]}</text>
  ));
  const firstLegs = map(sets.a, (x) => (f[x] !== undefined ? arrow("f", x, f[x], ["a", "b"]) : null));
  const secondLegs = map(sets.b, (y) => (g[y] !== undefined ? arrow("g", y, g[y], ["b", "c"]) : null));
  const startNodes = map(sets.a, (id) => node("a", id));
  const middleNodes = map(sets.b, (id) => node("b", id));
  const endNodes = map(sets.c, (id) => node("c", id));
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="h-auto w-full select-none" fill="none">
      <defs>
        {arrowHeads}
      </defs>
      {columnNames}
      <text x={(X.a + X.b) / 2} y={22} textAnchor="middle" fontSize="16" fontWeight="700" fontStyle="italic" fill={HUE.f}>{labels.f}</text>
      <text x={(X.b + X.c) / 2} y={22} textAnchor="middle" fontSize="16" fontWeight="700" fontStyle="italic" fill={HUE.g}>{labels.g}</text>
      {oval("a")}
      {oval("b")}
      {oval("c")}
      {firstLegs}
      {secondLegs}
      {startNodes}
      {middleNodes}
      {endNodes}
    </svg>
  );
}
