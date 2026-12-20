"use client";

import React from "react";
import { constant, flatMap, fromPairs, includes, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import { compare } from "./order-poset-math";
import { type Poset, type PosetNode } from "./order-poset-families";
import { BUTTON_ROLE } from "./lab-looks";
import { order } from "./OrdersLabs.styles";

const VIEW = { width: 360, height: 300, margin: 22, top: 34, bottom: 30 };

interface OrderHasseSvgProps {
  readonly poset: Poset;
  readonly layers: PosetNode[][];
  readonly lines: [string, string][];
  readonly isStrict: boolean;
  readonly picks: string[];
  readonly onPick: (id: string) => void;
}

type NodeTone = "idle" | "first" | "second" | "related" | "apart";

const nodeWidth = ({ text }: PosetNode) => 18 + text.length * 7.5;

/** Every member gets a spot: one row per height, spread evenly; the lowest row sits at the bottom. */
function layout(layers: PosetNode[][]) {
  const rowGap = (VIEW.height - VIEW.top - VIEW.bottom) / Math.max(1, layers.length - 1);
  const placeLayerNodes = (row: PosetNode[], index: number) => {
    const placeNode = ({ id }: PosetNode, otherIndex: number) => {
      const span = (VIEW.width - 2 * VIEW.margin) / row.length;
      return [id, { x: VIEW.margin + span * (otherIndex + 0.5), y: VIEW.height - VIEW.bottom - index * rowGap }];
    };
    return map(row, placeNode);
  };
  return fromPairs(flatMap(layers, placeLayerNodes));
}

const fill = (tone: NodeTone) =>
  match(tone)
    .with("first", constant("var(--accent-gold)"))
    .with("second", constant("var(--accent-secondary)"))
    .with("related", constant("color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))"))
    .otherwise(constant("var(--bg-surface)"));

const ORDER_HASSE_SVG = {
  mark: { r: 6, stroke: "var(--accent-gold)", strokeWidth: 1.6, strokeDasharray: "3 2" },
  node: { height: 22, rx: 11, stroke: "var(--accent-secondary)", strokeWidth: 1.8 },
  nodeLabel: { textAnchor: "middle", fontSize: "13", fontWeight: "700" },
  drawing: { viewBox: `0 0 ${VIEW.width} ${VIEW.height}`, className: order.hasseSvg(), fill: "none" },
} as const;

const whenIdOrId = () => "first" as const;
const whenId = () => "second" as const;
const otherwiseIdle = () => "idle" as const;

/** Hasse diagram: a line from x up to y when x sits right below y. Non-strict mode shows the loops of Id. */
export function OrderHasseSvg({ poset, layers, lines, isStrict, picks, onPick }: OrderHasseSvgProps) {
  const at = layout(layers);
  const toneOf = (id: string): NodeTone => {
    const whenOnePickTone = ([firstPick]: [string]) =>
      compare(poset, firstPick, id) === "incomparable" ? ("apart" as const) : ("related" as const);
    return match(picks)
      .with([id, P._], [id], whenIdOrId)
      .with([P._, id], whenId)
      .with([P.string], whenOnePickTone)
      .otherwise(otherwiseIdle);
  };

  /** A line is lit when it lies on the way between the picked members (or above / below a lone pick). */
  const lit = ([lowerId, upperId]: [string, string]) => {
    const whenOnePickLine = ([firstPick]: [string]) =>
      poset.lessOrEqual(firstPick, lowerId) || poset.lessOrEqual(upperId, firstPick);
    const whenStringAndString = ([firstPick, secondPick]: [string, string]) =>
      (poset.lessOrEqual(firstPick, lowerId) && poset.lessOrEqual(upperId, secondPick)) ||
      (poset.lessOrEqual(secondPick, lowerId) && poset.lessOrEqual(upperId, firstPick));
    return match(picks)
      .with([P.string], whenOnePickLine)
      .with([P.string, P.string], whenStringAndString)
      .otherwise(constant(false));
  };
  const renderCoverLine = (otherLine: [string, string]) => {
    const lineStroke = lit(otherLine) ? "var(--accent-gold)" : "var(--border-strong)";
    const lineWidth = lit(otherLine) ? 3 : 1.8;
    const coverKey = `${otherLine[0]}-${otherLine[1]}`;
    const cover = {
      x1: at[otherLine[0]].x,
      y1: at[otherLine[0]].y - 11,
      x2: at[otherLine[1]].x,
      y2: at[otherLine[1]].y + 11,
    };
    return <line key={coverKey} {...cover} stroke={lineStroke} strokeWidth={lineWidth} />;
  };

  const coverLines = map(lines, renderCoverLine);
  const renderNodeMark = (otherNode: PosetNode) => {
    const nodeCenter = at[otherNode.id];
    const boxWidth = nodeWidth(otherNode);
    const tone = toneOf(otherNode.id);
    const nodeOpacity = tone === "apart" ? 0.4 : 1;
    const pickNode = () => onPick(otherNode.id);
    const handleKeyDown = (event: React.KeyboardEvent<SVGGElement>) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      onPick(otherNode.id);
    };
    const mark = { cx: nodeCenter.x + boxWidth / 2 - 2, cy: nodeCenter.y - 13 };
    const loopMark = !isStrict ? <circle {...mark} {...ORDER_HASSE_SVG.mark} /> : null;
    const labelFill = tone === "first" || tone === "second" ? "#ffffff" : "var(--ink-primary)";
    const node = { x: nodeCenter.x - boxWidth / 2, y: nodeCenter.y - 11, width: boxWidth };
    const nodeLabelY = nodeCenter.y + 4.5;
    return (
      <g
        key={otherNode.id}
        role={BUTTON_ROLE}
        tabIndex={IN_TAB_ORDER}
        aria-label={otherNode.text}
        aria-pressed={includes(picks, otherNode.id)}
        className={order.hasseNode()}
        opacity={nodeOpacity}
        onClick={pickNode}
        onKeyDown={handleKeyDown}
      >
        {loopMark}
        <rect {...node} {...ORDER_HASSE_SVG.node} fill={fill(tone)} />
        <text x={nodeCenter.x} y={nodeLabelY} {...ORDER_HASSE_SVG.nodeLabel} fill={labelFill}>
          {otherNode.text}
        </text>
      </g>
    );
  };
  const nodeMarks = map(poset.nodes, renderNodeMark);
  return (
    <svg {...ORDER_HASSE_SVG.drawing}>
      {coverLines}
      {nodeMarks}
    </svg>
  );
}
