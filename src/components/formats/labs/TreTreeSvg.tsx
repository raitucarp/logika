"use client";

import React from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import type { TreeShape, TreeSpot } from "./tre-tree-math";
import { BUTTON_ROLE } from "./lab-looks";
import { tre } from "./TreesLabs.styles";

const VIEW = { width: 360, margin: 22, top: 30, row: 66 };

export type ExplorerTone = "idle" | "picked" | "ancestor" | "child" | "descendant";

interface TreTreeSvgProps {
  readonly shape: TreeShape;
  readonly spots: Record<string, TreeSpot>;
  readonly slots: number;
  readonly depth: number;
  readonly toneOf: (id: string) => ExplorerTone;
  /** Knots of the branch being traced (lit in gold), or an empty list. */
  readonly branch: string[];
  readonly onPick: (id: string) => void;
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
const lineLook = (isLit: boolean, isChain: boolean) =>
  match({ isLit, isChain })
    .with({ isLit: true }, () => ({ stroke: "var(--accent-gold)", width: 3.6 }))
    .with({ isChain: true }, () => ({ stroke: "var(--accent-secondary)", width: 2.8 }))
    .otherwise(() => ({ stroke: "var(--border-strong)", width: 1.8 }));

const TRE_TREE_SVG = {
  plate: { height: 22, rx: 11 },
  plateLabel: { textAnchor: "middle", fontSize: "12.5", fontWeight: "700" },
  drawing: { className: tre.svg(), fill: "none" },
} as const;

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

  const linkLines = map(shape.links, ({ from, to }) => {
    const p = at(from);
    const q = at(to);
    const look = lineLook(lit(from, to), includes(["ancestor", "picked"], toneOf(to)));
    const linkKey = `${from}-${to}`;
    const linkPath = `M${p.x} ${p.y - 11} C${p.x} ${p.y - VIEW.row / 2} ${q.x} ${q.y + VIEW.row / 2} ${q.x} ${q.y + 11}`;
    return <path key={linkKey} d={linkPath} stroke={look.stroke} strokeWidth={look.width} />;
  });
  const nodeMarks = map(shape.nodes, ({ id, label, name }) => {
    const p = at(id);
    const tone = toneOf(id);
    const w = pillWidth(label);
    const pickNode = () => onPick(id);
    const nodeStroke = tone === "child" ? "var(--accent-gold)" : "var(--accent-secondary)";
    const nodeStrokeWidth = tone === "idle" ? 1.6 : 2.2;
    const labelFill = tone === "picked" ? "#1a1a1a" : "var(--ink-primary)";
    const isPicked = tone === "picked";
    const plate = { x: p.x - w / 2, y: p.y - 11, width: w };
    const plateLabelY = p.y + 4.5;
    return (
      <g
        key={id}
        role={BUTTON_ROLE}
        tabIndex={IN_TAB_ORDER}
        aria-label={name}
        aria-pressed={isPicked}
        className={tre.knot()}
        onClick={pickNode}
        onKeyDown={press(id)}
      >
        <rect {...plate} {...TRE_TREE_SVG.plate} fill={fill(tone)} stroke={nodeStroke} strokeWidth={nodeStrokeWidth} />
        <text x={p.x} y={plateLabelY} {...TRE_TREE_SVG.plateLabel} fill={labelFill}>
          {label}
        </text>
      </g>
    );
  });
  const drawingViewBox = `0 0 ${VIEW.width} ${height}`;
  return (
    <svg viewBox={drawingViewBox} {...TRE_TREE_SVG.drawing}>
      {linkLines}
      {nodeMarks}
    </svg>
  );
}
