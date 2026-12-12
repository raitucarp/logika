"use client";

import React from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { TreeShape, TreeSpot } from "./tre-tree-math";
import { tre } from "./TreesLabs.styles";

const VIEW = { width: 360, margin: 22, top: 30, row: 66 };

export type ExplorerTone = "idle" | "picked" | "ancestor" | "child" | "descendant";

interface TreTreeSvgProps {
  shape: TreeShape;
  spots: Record<string, TreeSpot>;
  slots: number;
  depth: number;
  toneOf: (id: string) => ExplorerTone;
  /** Knots of the branch being traced (lit in gold), or an empty list. */
  branch: string[];
  onPick: (id: string) => void;
}

const fill = (tone: ExplorerTone) =>
  match(tone)
    .with("picked", () => "var(--accent-gold)")
    .with("ancestor", () => "color-mix(in srgb, var(--accent-secondary) 26%, var(--bg-surface))")
    .with("child", () => "color-mix(in srgb, var(--accent-gold) 30%, var(--bg-surface))")
    .with("descendant", () => "color-mix(in srgb, var(--accent-gold) 10%, var(--bg-surface))")
    .with("idle", () => "var(--bg-surface)")
    .exhaustive();

const pillWidth = (label: string) => 20 + label.length * 7.5;

/** Gold along the traced branch, teal along the picked knot's chain of ancestors, grey elsewhere. */
const lineLook = (isLit: boolean, chain: boolean) =>
  match({ isLit, chain })
    .with({ isLit: true }, () => ({ stroke: "var(--accent-gold)", width: 3.6 }))
    .with({ chain: true }, () => ({ stroke: "var(--accent-secondary)", width: 2.8 }))
    .otherwise(() => ({ stroke: "var(--border-strong)", width: 1.8 }));

/** The tree grows upwards: the root at the foot, each generation one row higher, leaves spread evenly. */
export function TreTreeSvg({ shape, spots, slots, depth, toneOf, branch, onPick }: TreTreeSvgProps) {
  const height = VIEW.top * 2 + depth * VIEW.row;
  const span = (VIEW.width - 2 * VIEW.margin) / Math.max(1, slots);
  const at = (id: string) => ({ x: VIEW.margin + (spots[id].slot + 0.5) * span, y: height - VIEW.top - spots[id].depth * VIEW.row });
  const lit = (from: string, to: string) => includes(branch, from) && includes(branch, to);
  const press = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onPick(id);
  };

  return (
    <svg viewBox={`0 0 ${VIEW.width} ${height}`} className={tre.svg()} fill="none">
      {map(shape.links, (l) => {
        const p = at(l.from);
        const q = at(l.to);
        const look = lineLook(lit(l.from, l.to), includes(["ancestor", "picked"], toneOf(l.to)));
        return (
          <path
            key={`${l.from}-${l.to}`}
            d={`M${p.x} ${p.y - 11} C${p.x} ${p.y - VIEW.row / 2} ${q.x} ${q.y + VIEW.row / 2} ${q.x} ${q.y + 11}`}
            stroke={look.stroke}
            strokeWidth={look.width}
          />
        );
      })}
      {map(shape.nodes, (n) => {
        const p = at(n.id);
        const tone = toneOf(n.id);
        const w = pillWidth(n.label);
        return (
          <g key={n.id} role="button" tabIndex={0} aria-label={n.name} aria-pressed={tone === "picked"} className={tre.knot()} onClick={() => onPick(n.id)} onKeyDown={press(n.id)}>
            <rect x={p.x - w / 2} y={p.y - 11} width={w} height={22} rx={11} fill={fill(tone)} stroke={tone === "child" ? "var(--accent-gold)" : "var(--accent-secondary)"} strokeWidth={tone === "idle" ? 1.6 : 2.2} />
            <text x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={tone === "picked" ? "#1a1a1a" : "var(--ink-primary)"}>
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
