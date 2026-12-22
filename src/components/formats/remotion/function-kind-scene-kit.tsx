"use client";

import React from "react";
import { find, map } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX } from "./prop-scene-kit-parts";
import {
  type PanelNode,
  type MappingPanelProps,
  ARROW_TONES,
  IS_DANCER,
  GAP,
  DOT_RADIUS,
  PanelOval,
  GrowingArrow,
} from "./function-kind-scene-kit-parts";
import type { SceneTone } from "./prop-scene-kit-parts";
import type { PanelArrow } from "./function-kind-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

const PANEL_DOT = {
  ringCircle: { r: DOT_RADIUS + 7, fill: "none", strokeWidth: "3", strokeDasharray: "6 4" },
  disc: { r: DOT_RADIUS, fill: "#13202e", strokeWidth: "3" },
  nodeText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "17", fontWeight: "bold" },
} as const;

interface PanelDotProps {
  readonly node: PanelNode;
  readonly centerX: number;
  readonly centerY: number;
  readonly isDancer?: boolean;
}

/** One dot of the picture with its symbol, ringed when the scene points at it. */
function PanelDot({ node, centerX, centerY, isDancer = false }: PanelDotProps) {
  const { label, ring, ringProgress = 1, opacity = 1 } = node;
  const nodeRing = ring ? (
    <circle cx={centerX} cy={centerY} {...PANEL_DOT.ringCircle} stroke={TONE_HEX[ring]} opacity={ringProgress} />
  ) : null;
  const nodeStroke = isDancer ? TONE_HEX.teal : TONE_HEX.gold;
  const nodeFontStyle = isDancer ? "italic" : "normal";
  const nodeTextY = centerY + 6;
  return (
    <g opacity={opacity}>
      {nodeRing}
      <circle cx={centerX} cy={centerY} {...PANEL_DOT.disc} stroke={nodeStroke} />
      <text x={centerX} y={nodeTextY} {...PANEL_DOT.nodeText} fontStyle={nodeFontStyle}>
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
  uniqueIdentifier,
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
  const labelX = x + 44;
  const radiusX = x + width - 44;
  const rowY = (slot: number) => y + 56 + slot * gap;
  const renderArrowHead = (tone: SceneTone) => {
    const arrowheadId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  };
  const arrowHeads = map(ARROW_TONES, renderArrowHead);
  const titleText = { x: x + width / 2, y: y - 12 };
  const panelTitle = title ? (
    <Drawing.Text {...titleText} {...MAPPING_PANEL.titleText}>
      {title}
    </Drawing.Text>
  ) : null;
  const leftTextY = y + 14;
  const leftCaption = leftLabel ? (
    <Drawing.Text x={labelX} y={leftTextY} {...MAPPING_PANEL.leftText}>
      {leftLabel}
    </Drawing.Text>
  ) : null;
  const rightTextY = y + 14;
  const rightCaption = rightLabel ? (
    <Drawing.Text x={radiusX} y={rightTextY} {...MAPPING_PANEL.rightText}>
      {rightLabel}
    </Drawing.Text>
  ) : null;
  const renderPanelArrow = (arrow: PanelArrow) => {
    const from = find(left, { id: arrow.from });
    const to = find(right, { id: arrow.to });
    if (!from || !to) return null;
    const arrowKey = `${arrow.from}-${arrow.to}`;
    const tone = arrow.tone ?? "base";
    return (
      <GrowingArrow
        key={arrowKey}
        uniqueIdentifier={uniqueIdentifier}
        startX={labelX}
        endX={radiusX}
        startY={rowY(from.slot)}
        endY={rowY(to.slot)}
        progress={arrow.progress}
        tone={tone}
      />
    );
  };
  const panelArrows = map(arrows, renderPanelArrow);
  const renderDancer = (node: PanelNode) => (
    <PanelDot key={node.id} node={node} centerX={labelX} centerY={rowY(node.slot)} isDancer={IS_DANCER} />
  );
  const dancers = map(left, renderDancer);
  const renderMaterial = (node: PanelNode) => (
    <PanelDot key={node.id} node={node} centerX={radiusX} centerY={rowY(node.slot)} />
  );
  const materials = map(right, renderMaterial);
  return (
    <Drawing.Group>
      <Drawing.Definitions>{arrowHeads}</Drawing.Definitions>
      {panelTitle}
      {leftCaption}
      {rightCaption}
      <PanelOval centerX={labelX} span={left.length} gap={gap} rowY={rowY} stroke={TONE_HEX.teal} />
      <PanelOval centerX={radiusX} span={rightSpan} gap={gap} rowY={rowY} stroke={TONE_HEX.gold} />
      {panelArrows}
      {dancers}
      {materials}
    </Drawing.Group>
  );
}

const createPanelNode = (id: string, slot: number) => ({ id, label: id, slot });

/** Nodes in rows 0, 1, 2, … from a list of symbols. */
export const column = (ids: string[]): PanelNode[] => map(ids, createPanelNode);
