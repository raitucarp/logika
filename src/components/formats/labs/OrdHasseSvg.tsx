"use client";

import React from "react";
import { flatMap, fromPairs, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { compare, type Poset, type PosetNode } from "./ord-poset-math";
import { ord } from "./OrdersLabs.styles";

const VIEW = { width: 360, height: 300, margin: 22, top: 34, bottom: 30 };

interface OrdHasseSvgProps {
  poset: Poset;
  layers: PosetNode[][];
  lines: [string, string][];
  strict: boolean;
  picks: string[];
  onPick: (id: string) => void;
}

type NodeTone = "idle" | "first" | "second" | "related" | "apart";

const nodeWidth = (n: PosetNode) => 18 + n.text.length * 7.5;

/** Every member gets a spot: one row per height, spread evenly; the lowest row sits at the bottom. */
function layout(layers: PosetNode[][]) {
  const rowGap = (VIEW.height - VIEW.top - VIEW.bottom) / Math.max(1, layers.length - 1);
  return fromPairs(
    flatMap(layers, (row, k) =>
      map(row, (n, i) => {
        const span = (VIEW.width - 2 * VIEW.margin) / row.length;
        return [n.id, { x: VIEW.margin + span * (i + 0.5), y: VIEW.height - VIEW.bottom - k * rowGap }];
      })
    )
  );
}

const fill = (tone: NodeTone) =>
  match(tone)
    .with("first", () => "var(--accent-gold)")
    .with("second", () => "var(--accent-secondary)")
    .with("related", () => "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))")
    .otherwise(() => "var(--bg-surface)");

/** Hasse diagram: a line from x up to y when x sits right below y. Non-strict mode shows the loops of Id. */
export function OrdHasseSvg({ poset, layers, lines, strict, picks, onPick }: OrdHasseSvgProps) {
  const at = layout(layers);
  const toneOf = (id: string): NodeTone =>
    match(picks)
      .with([id, P._], [id], () => "first" as const)
      .with([P._, id], () => "second" as const)
      .with([P.string], ([f]) => (compare(poset, f, id) === "incomparable" ? ("apart" as const) : ("related" as const)))
      .otherwise(() => "idle" as const);

  /** A line is lit when it lies on the way between the picked members (or above / below a lone pick). */
  const lit = ([u, v]: [string, string]) =>
    match(picks)
      .with([P.string], ([f]) => poset.leq(f, u) || poset.leq(v, f))
      .with([P.string, P.string], ([f, s]) => (poset.leq(f, u) && poset.leq(v, s)) || (poset.leq(s, u) && poset.leq(v, f)))
      .otherwise(() => false);

  return (
    <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className={ord.hasseSvg()} fill="none">
      {map(lines, (l) => (
        <line
          key={`${l[0]}-${l[1]}`}
          x1={at[l[0]].x}
          y1={at[l[0]].y - 11}
          x2={at[l[1]].x}
          y2={at[l[1]].y + 11}
          stroke={lit(l) ? "var(--accent-gold)" : "var(--border-strong)"}
          strokeWidth={lit(l) ? 3 : 1.8}
        />
      ))}
      {map(poset.nodes, (n) => {
        const p = at[n.id];
        const w = nodeWidth(n);
        const tone = toneOf(n.id);
        return (
          <g
            key={n.id}
            role="button"
            tabIndex={0}
            aria-label={n.text}
            aria-pressed={includes(picks, n.id)}
            className={ord.hasseNode()}
            opacity={tone === "apart" ? 0.4 : 1}
            onClick={() => onPick(n.id)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              onPick(n.id);
            }}
          >
            {!strict && (
              <circle cx={p.x + w / 2 - 2} cy={p.y - 13} r={6} stroke="var(--accent-gold)" strokeWidth={1.6} strokeDasharray="3 2" />
            )}
            <rect x={p.x - w / 2} y={p.y - 11} width={w} height={22} rx={11} fill={fill(tone)} stroke="var(--accent-secondary)" strokeWidth={1.8} />
            <text x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill={tone === "first" || tone === "second" ? "#ffffff" : "var(--ink-primary)"}>
              {n.text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
