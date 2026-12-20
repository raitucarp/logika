"use client";

import React from "react";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import { GRAPH, type Point } from "./prop-graph-geometry";
import { BUTTON_ROLE } from "./lab-looks";
import { tree } from "./TreesLabs.styles";
import { constant } from "lodash-es";

const VIEW = { width: 360, height: 318 };

export type KnotTone = "idle" | "selected" | "witness" | "root";

const knotStroke = (tone: KnotTone) =>
  match(tone)
    .with("selected", "root", constant("var(--accent-gold)"))
    .with("witness", constant("var(--accent-primary)"))
    .with("idle", constant("var(--ink-secondary)"))
    .exhaustive();

export const TREE_LINK_SVG = {
  halo: { r: GRAPH.node + 5, opacity: 0.28 },
  disc: { r: GRAPH.node, fill: "var(--bg-surface)" },
  knotLabel: {
    textAnchor: "middle",
    fontSize: "18",
    fontWeight: "700",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
  knotName: { textAnchor: "middle", fontSize: "11", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: { viewBox: `0 0 ${VIEW.width} ${VIEW.height}`, className: tree.svg(), fill: "none" },
} as const;

interface KnotMarkProps {
  readonly at: Record<string, Point>;
  readonly id: string;
  readonly knotTone: (id: string) => KnotTone;
  readonly onNodeClick: (id: string) => void;
  readonly name: string;
  readonly selected: string | null;
  readonly press: (id: string) => (event: React.KeyboardEvent) => void;
}

/** One knot: a button while links can be drawn. */
export function KnotMark({ at, id, knotTone, onNodeClick, name, selected, press }: KnotMarkProps) {
  const point = at[id];
  const tone = knotTone(id);
  const clickKnot = () => onNodeClick(id);
  const haloFill = tone === "idle" ? "transparent" : knotStroke(tone);
  const haloStrokeWidth = tone === "idle" ? 2.2 : 3.2;
  const knotLabelY = point.y + 6;
  const knotNameY = point.y + GRAPH.node + 15;
  return (
    <g
      role={BUTTON_ROLE}
      tabIndex={IN_TAB_ORDER}
      aria-label={name}
      aria-pressed={selected === id}
      className={tree.knot()}
      onClick={clickKnot}
      onKeyDown={press(id)}
    >
      <circle cx={point.x} cy={point.y} {...TREE_LINK_SVG.halo} fill={haloFill} />
      <circle
        cx={point.x}
        cy={point.y}
        {...TREE_LINK_SVG.disc}
        stroke={knotStroke(tone)}
        strokeWidth={haloStrokeWidth}
      />
      <text x={point.x} y={knotLabelY} {...TREE_LINK_SVG.knotLabel}>
        {id}
      </text>
      <text x={point.x} y={knotNameY} {...TREE_LINK_SVG.knotName}>
        {name}
      </text>
    </g>
  );
}
