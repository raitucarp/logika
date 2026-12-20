"use client";

import React from "react";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import { GRAPH, type Pt } from "./prop-graph-geometry";
import { BUTTON_ROLE } from "./lab-looks";
import { tre } from "./TreesLabs.styles";

const VIEW = { width: 360, height: 318 };

export type KnotTone = "idle" | "selected" | "witness" | "root";

const knotStroke = (tone: KnotTone) =>
  match(tone)
    .with("selected", "root", () => "var(--accent-gold)")
    .with("witness", () => "var(--accent-primary)")
    .with("idle", () => "var(--ink-secondary)")
    .exhaustive();

export const TRE_LINK_SVG = {
  halo: { r: GRAPH.node + 5, opacity: 0.28 },
  disc: { r: GRAPH.node, fill: "var(--bg-surface)" },
  knotLabel: { textAnchor: "middle", fontSize: "18", fontWeight: "700", fontStyle: "italic", fill: "var(--ink-primary)" },
  knotName: { textAnchor: "middle", fontSize: "11", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: { viewBox: `0 0 ${VIEW.width} ${VIEW.height}`, className: tre.svg(), fill: "none" },
} as const;

interface KnotMarkProps {
  readonly at: Record<string, Pt>;
  readonly id: string;
  readonly knotTone: (id: string) => KnotTone;
  readonly onNodeClick: (id: string) => void;
  readonly name: string;
  readonly selected: string | null;
  readonly press: (id: string) => (e: React.KeyboardEvent) => void;
}

/** One knot: a button while links can be drawn. */
export function KnotMark({ at, id, knotTone, onNodeClick, name, selected, press }: KnotMarkProps) {
  const p = at[id];
  const tone = knotTone(id);
  const clickKnot = () => onNodeClick(id);
  const haloFill = tone === "idle" ? "transparent" : knotStroke(tone);
  const haloStrokeWidth = tone === "idle" ? 2.2 : 3.2;
  const knotLabelY = p.y + 6;
  const knotNameY = p.y + GRAPH.node + 15;
  return (
    <g
      role={BUTTON_ROLE}
      tabIndex={IN_TAB_ORDER}
      aria-label={name}
      aria-pressed={selected === id}
      className={tre.knot()}
      onClick={clickKnot}
      onKeyDown={press(id)}
    >
      <circle cx={p.x} cy={p.y} {...TRE_LINK_SVG.halo} fill={haloFill} />
      <circle cx={p.x} cy={p.y} {...TRE_LINK_SVG.disc} stroke={knotStroke(tone)} strokeWidth={haloStrokeWidth} />
      <text x={p.x} y={knotLabelY} {...TRE_LINK_SVG.knotLabel}>
        {id}
      </text>
      <text x={p.x} y={knotNameY} {...TRE_LINK_SVG.knotName}>
        {name}
      </text>
    </g>
  );
}
