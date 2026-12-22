"use client";

import React from "react";
import { find, map, split } from "lodash-es";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit-parts";
import type { StageLabels } from "./stage-kit";
import {
  type WayNode,
  type WayArrow,
  type TwoWayPanelProps,
  NODE,
  IS_FORTH,
  TONES,
  WayCurve,
  NODE_LOOKS,
  WayNodeSvg,
} from "./inverse-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

const TWO_WAY_PANEL = {
  titleText: { textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  leftText: { textAnchor: "middle", fill: "#d9b56a", fontSize: "15", fontWeight: "bold" },
  rightText: { textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "15", fontWeight: "bold" },
} as const;

/** Signs on the left (leaf pills), spellings on the right (paper slips), f going over and the way back coming under. */
export function TwoWayPanel({
  uniqueIdentifier,
  x,
  y,
  width,
  left,
  right,
  forth,
  back,
  title,
  leftLabel,
  rightLabel,
  gap = 44,
}: TwoWayPanelProps) {
  const labelX = x + NODE.width / 2 + 4;
  const radiusX = x + width - NODE.width / 2 - 4;
  const rowY = (slot: number) => y + 50 + slot * gap;
  const renderArrowHead = (tone: SceneTone) => {
    const arrowheadId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  };
  const arrowHeads = map(TONES, renderArrowHead);
  const titleText = { x: x + width / 2, y: y - 10 };
  const panelTitle = title ? (
    <Drawing.Text {...titleText} {...TWO_WAY_PANEL.titleText}>
      {title}
    </Drawing.Text>
  ) : null;
  const leftTextY = y + 16;
  const leftCaption = leftLabel ? (
    <Drawing.Text x={labelX} y={leftTextY} {...TWO_WAY_PANEL.leftText}>
      {leftLabel}
    </Drawing.Text>
  ) : null;
  const rightTextY = y + 16;
  const rightCaption = rightLabel ? (
    <Drawing.Text x={radiusX} y={rightTextY} {...TWO_WAY_PANEL.rightText}>
      {rightLabel}
    </Drawing.Text>
  ) : null;
  const renderForthArrow = ({ from, to, progress, tone = "base" }: WayArrow) => {
    const sign = find(left, { id: from });
    const spelling = find(right, { id: to });
    if (!sign || !spelling) return null;
    const arrowKey = `f-${from}-${to}`;
    const startX = labelX + NODE.width / 2 + 2;
    const endX = radiusX - NODE.width / 2 - 6;
    return (
      <WayCurve
        key={arrowKey}
        uniqueIdentifier={uniqueIdentifier}
        startX={startX}
        endX={endX}
        startY={rowY(sign.slot)}
        endY={rowY(spelling.slot)}
        progress={progress}
        tone={tone}
        isForth={IS_FORTH}
      />
    );
  };
  const forthArrows = map(forth, renderForthArrow);
  const renderBackArrow = ({ from, to, progress, tone = "gold" }: WayArrow) => {
    const spelling = find(right, { id: from });
    const sign = find(left, { id: to });
    if (!spelling || !sign) return null;
    const arrowKey = `g-${from}-${to}`;
    const startX = radiusX - NODE.width / 2 - 2;
    const endX = labelX + NODE.width / 2 + 6;
    return (
      <WayCurve
        key={arrowKey}
        uniqueIdentifier={uniqueIdentifier}
        startX={startX}
        endX={endX}
        startY={rowY(spelling.slot)}
        endY={rowY(sign.slot)}
        progress={progress}
        tone={tone}
      />
    );
  };
  const backArrows = map(back, renderBackArrow);
  const renderLeftNode = (node: WayNode) => (
    <WayNodeSvg key={node.id} node={node} centerX={labelX} centerY={rowY(node.slot)} look={NODE_LOOKS.leaf} />
  );
  const leftNodes = map(left, renderLeftNode);
  const renderRightNode = (node: WayNode) => (
    <WayNodeSvg key={node.id} node={node} centerX={radiusX} centerY={rowY(node.slot)} look={NODE_LOOKS.paper} />
  );
  const rightNodes = map(right, renderRightNode);
  return (
    <Drawing.Group>
      <Drawing.Definitions>{arrowHeads}</Drawing.Definitions>
      {panelTitle}
      {leftCaption}
      {rightCaption}
      {forthArrows}
      {backArrows}
      {leftNodes}
      {rightNodes}
    </Drawing.Group>
  );
}

const createRowNode = (id: string, slot: number) => ({ id, slot });

/** Nodes in rows 0, 1, 2, … from a list of ids. */
export const rows = (ids: string[]): WayNode[] => map(ids, createRowNode);

/** A comma list from the stage labels, with a fallback. */
export const listOf = (labels: StageLabels, key: string, fallback: string) => split(labels[key] ?? fallback, ",");

/** Arrows from a stage label like "ka>ka,ngka>ka": each pair drawn in turn from frame `start`, `step` frames apart. */
export const arrowsOf = (specification: string | undefined, frame: number, start: number, step = 4): WayArrow[] => {
  const createArrow = (pair: string, index: number) => {
    const [from, to] = split(pair, ">");
    return { from, to, progress: grow(frame, start + index * step, start + index * step + 10) };
  };
  return map(split(specification ?? "", ","), createArrow);
};
