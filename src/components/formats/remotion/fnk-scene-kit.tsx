"use client";

import React from "react";
import { find, map } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX } from "./prop-scene-kit-parts";
import { type PanelNode, type MappingPanelProps, ARROW_TONES, IS_DANCER, GAP, R, PanelOval, GrowingArrow } from "./fnk-scene-kit-parts";

const PANEL_DOT = {
  ringCircle: { r: R + 7, fill: "none", strokeWidth: "3", strokeDasharray: "6 4" },
  disc: { r: R, fill: "#13202e", strokeWidth: "3" },
  nodeText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "17", fontWeight: "bold" },
} as const;

/** One dot of the picture with its symbol, ringed when the scene points at it. */
function PanelDot({
  node,
  cx,
  cy,
  isDancer = false,
}: {
  readonly node: PanelNode;
  readonly cx: number;
  readonly cy: number;
  readonly isDancer?: boolean;
}) {
  const { label, ring, ringP = 1, opacity = 1 } = node;
  const nodeRing = ring ? <circle cx={cx} cy={cy} {...PANEL_DOT.ringCircle} stroke={TONE_HEX[ring]} opacity={ringP} /> : null;
  const nodeStroke = isDancer ? TONE_HEX.teal : TONE_HEX.gold;
  const nodeFontStyle = isDancer ? "italic" : "normal";
  const nodeTextY = cy + 6;
  return (
    <g opacity={opacity}>
      {nodeRing}
      <circle cx={cx} cy={cy} {...PANEL_DOT.disc} stroke={nodeStroke} />
      <text x={cx} y={nodeTextY} {...PANEL_DOT.nodeText} fontStyle={nodeFontStyle}>
        {label}
      </text>
    </g>
  );
}

const MAPPING_PANEL = {
  titleText: { textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  leftText: { textAnchor: "middle", fill: TONE_HEX.teal, fontSize: "15", fontWeight: "bold" },
  rightText: { textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "15", fontWeight: "bold" },
} as const;

/** Two ovals like the pictures of the lesson, dancers on the left and mats on the right, joined by arrows. */
export function MappingPanel({
  uid,
  x,
  y,
  width,
  left,
  right,
  rightSpan,
  arrows,
  title,
  leftLabel,
  rightLabel,
  gap = GAP,
}: MappingPanelProps) {
  const lx = x + 44;
  const rx = x + width - 44;
  const rowY = (slot: number) => y + 56 + slot * gap;
  const arrowHeads = map(ARROW_TONES, (tone) => {
    const arrowheadId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  });
  const titleText = { x: x + width / 2, y: y - 12 };
  const panelTitle = title ? (
    <text {...titleText} {...MAPPING_PANEL.titleText}>
      {title}
    </text>
  ) : null;
  const leftTextY = y + 14;
  const leftCaption = leftLabel ? (
    <text x={lx} y={leftTextY} {...MAPPING_PANEL.leftText}>
      {leftLabel}
    </text>
  ) : null;
  const rightTextY = y + 14;
  const rightCaption = rightLabel ? (
    <text x={rx} y={rightTextY} {...MAPPING_PANEL.rightText}>
      {rightLabel}
    </text>
  ) : null;
  const panelArrows = map(arrows, (a) => {
    const from = find(left, { id: a.from });
    const to = find(right, { id: a.to });
    if (!from || !to) return null;
    const arrowKey = `${a.from}-${a.to}`;
    const tone = a.tone ?? "base";
    return (
      <GrowingArrow key={arrowKey} uid={uid} startX={lx} endX={rx} startY={rowY(from.slot)} endY={rowY(to.slot)} p={a.p} tone={tone} />
    );
  });
  const dancers = map(left, (node) => <PanelDot key={node.id} node={node} cx={lx} cy={rowY(node.slot)} isDancer={IS_DANCER} />);
  const mats = map(right, (node) => <PanelDot key={node.id} node={node} cx={rx} cy={rowY(node.slot)} />);
  return (
    <g>
      <defs>{arrowHeads}</defs>
      {panelTitle}
      {leftCaption}
      {rightCaption}
      <PanelOval cx={lx} span={left.length} gap={gap} rowY={rowY} stroke={TONE_HEX.teal} />
      <PanelOval cx={rx} span={rightSpan} gap={gap} rowY={rowY} stroke={TONE_HEX.gold} />
      {panelArrows}
      {dancers}
      {mats}
    </g>
  );
}

/** Nodes in rows 0, 1, 2, … from a list of symbols. */
export const column = (ids: string[]): PanelNode[] => map(ids, (id, slot) => ({ id, label: id, slot }));
