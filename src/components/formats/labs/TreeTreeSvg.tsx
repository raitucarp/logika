"use client";

import React from "react";
import { constant, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import type { TreeShape, TreeSpot } from "./tree-tree-math";
import { BUTTON_ROLE } from "./lab-looks";
import { tree } from "./TreesLabs.styles";
import type { TreesLink } from "@/data/schema/trees-lab";

interface RenderNodeMarkInput {
  id: string;
  label: string;
  name: string;
}

const VIEW = { width: 360, margin: 22, top: 30, row: 66 };

export type ExplorerTone = "idle" | "picked" | "ancestor" | "child" | "descendant";

interface TreeTreeSvgProps {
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
    .with("picked", constant("var(--accent-gold)"))
    .with("ancestor", constant("color-mix(in srgb, var(--accent-secondary) 26%, var(--bg-surface))"))
    .with("child", constant("color-mix(in srgb, var(--accent-gold) 30%, var(--bg-surface))"))
    .with("descendant", constant("color-mix(in srgb, var(--accent-gold) 10%, var(--bg-surface))"))
    .with("idle", constant("var(--bg-surface)"))
    .exhaustive();

const pillWidth = (label: string) => 20 + label.length * 7.5;

const whenLit = () => ({ stroke: "var(--accent-gold)", width: 3.6 });
const whenChain = () => ({ stroke: "var(--accent-secondary)", width: 2.8 });
const otherwisePlainLine = () => ({ stroke: "var(--border-strong)", width: 1.8 });

/** Gold along the traced branch, teal along the picked knot's chain of ancestors, grey elsewhere. */
const lineLook = (isLit: boolean, isChain: boolean) =>
  match({ isLit, isChain })
    .with({ isLit: true }, whenLit)
    .with({ isChain: true }, whenChain)
    .otherwise(otherwisePlainLine);

const TREE_TREE_SVG = {
  plate: { height: 22, rx: 11 },
  plateLabel: { textAnchor: "middle", fontSize: "12.5", fontWeight: "700" },
  drawing: { className: tree.svg(), fill: "none" },
} as const;

/** The tree grows upwards: the root at the foot, each generation one row higher, leaves spread evenly. */
export function TreeTreeSvg({ shape, spots, slots, depth, toneOf, branch, onPick }: TreeTreeSvgProps) {
  const height = VIEW.top * 2 + depth * VIEW.row;
  const span = (VIEW.width - 2 * VIEW.margin) / Math.max(1, slots);
  const at = (id: string) => ({
    x: VIEW.margin + (spots[id].slot + 0.5) * span,
    y: height - VIEW.top - spots[id].depth * VIEW.row,
  });
  const lit = (from: string, to: string) => includes(branch, from) && includes(branch, to);
  const press = (id: string) => (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onPick(id);
  };
  const renderLink = ({ from, to }: TreesLink) => {
    const fromPoint = at(from);
    const toPoint = at(to);
    const look = lineLook(lit(from, to), includes(["ancestor", "picked"], toneOf(to)));
    const linkKey = `${from}-${to}`;
    const linkPath = `M${fromPoint.x} ${fromPoint.y - 11} C${fromPoint.x} ${fromPoint.y - VIEW.row / 2} ${toPoint.x} ${toPoint.y + VIEW.row / 2} ${toPoint.x} ${toPoint.y + 11}`;
    return <path key={linkKey} d={linkPath} stroke={look.stroke} strokeWidth={look.width} />;
  };

  const linkLines = map(shape.links, renderLink);
  const renderNodeMark = ({ id, label, name }: RenderNodeMarkInput) => {
    const nodePoint = at(id);
    const tone = toneOf(id);
    const plateWidth = pillWidth(label);
    const pickNode = () => onPick(id);
    const nodeStroke = tone === "child" ? "var(--accent-gold)" : "var(--accent-secondary)";
    const nodeStrokeWidth = tone === "idle" ? 1.6 : 2.2;
    const labelFill = tone === "picked" ? "#1a1a1a" : "var(--ink-primary)";
    const isPicked = tone === "picked";
    const plate = { x: nodePoint.x - plateWidth / 2, y: nodePoint.y - 11, width: plateWidth };
    const plateLabelY = nodePoint.y + 4.5;
    return (
      <g
        key={id}
        role={BUTTON_ROLE}
        tabIndex={IN_TAB_ORDER}
        aria-label={name}
        aria-pressed={isPicked}
        className={tree.knot()}
        onClick={pickNode}
        onKeyDown={press(id)}
      >
        <rect {...plate} {...TREE_TREE_SVG.plate} fill={fill(tone)} stroke={nodeStroke} strokeWidth={nodeStrokeWidth} />
        <text x={nodePoint.x} y={plateLabelY} {...TREE_TREE_SVG.plateLabel} fill={labelFill}>
          {label}
        </text>
      </g>
    );
  };
  const nodeMarks = map(shape.nodes, renderNodeMark);
  const drawingViewBox = `0 0 ${VIEW.width} ${height}`;
  return (
    <svg viewBox={drawingViewBox} {...TREE_TREE_SVG.drawing}>
      {linkLines}
      {nodeMarks}
    </svg>
  );
}
