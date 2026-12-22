"use client";

import React from "react";
import { map, zipObject } from "lodash-es";
import { GRAPH, arrowPath, nodePositions, type Point } from "@/components/formats/labs/prop-graph-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { type SceneTone, type SceneArrow, TONE_HEX } from "./prop-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

interface MiniGraphProps {
  readonly uniqueIdentifier: string;
  readonly ids: readonly string[];
  readonly arrows: readonly SceneArrow[];
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly title?: string;
  readonly titleColor?: string;
  readonly stamp?: string;
  readonly stampOpacity?: number;
  readonly stampTone?: SceneTone;
}

const MINI_GRAPH = {
  titleText: { textAnchor: "middle", fontSize: "19", fontWeight: "bold" },
  arrowLine: { pathLength: 1, fill: "none" },
  nodeDisc: { r: GRAPH.node, fill: "#13202e", stroke: "#49B6C6", strokeWidth: "3" },
  nodeText: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "21", fontStyle: "italic", fontWeight: "bold" },
  stampPlate: { y: -18, height: 32, rx: 16, fill: "rgba(15,23,42,0.85)", strokeWidth: "2" },
  stampText: { y: 5, textAnchor: "middle", fontSize: "16", fontWeight: "bold" },
  canvas: { viewBox: `0 0 ${GRAPH.width} ${GRAPH.height}`, overflow: "visible" },
} as const;

interface GraphNodesProps {
  readonly ids: readonly string[];
  readonly at: Readonly<Record<string, Point>>;
}

/** The members on their ring. */
function GraphNodes({ ids, at }: GraphNodesProps) {
  const renderGraphNode = (id: string) => {
    const nodeTextY = at[id].y + 7;
    return (
      <g key={id}>
        <circle cx={at[id].x} cy={at[id].y} {...MINI_GRAPH.nodeDisc} />
        <text x={at[id].x} y={nodeTextY} {...MINI_GRAPH.nodeText}>
          {id}
        </text>
      </g>
    );
  };
  const graphNodes = map(ids, renderGraphNode);
  return <>{graphNodes}</>;
}

/** A small stall graph (same geometry as the lab) placed inside a scene, with a title and a verdict stamp. */
export function MiniGraph({
  uniqueIdentifier,
  ids,
  arrows,
  x,
  y,
  width,
  title,
  titleColor = "#EBC163",
  stamp,
  stampOpacity = 0,
  stampTone = "teal",
}: MiniGraphProps) {
  const height = (width * GRAPH.height) / GRAPH.width;
  const at = zipObject(ids, nodePositions(ids.length));
  const tones: SceneTone[] = ["base", "gold", "teal", "coral"];

  const titleText = { x: x + width / 2, y: y - 6 };
  const graphTitle = title ? (
    <Drawing.Text {...titleText} {...MINI_GRAPH.titleText} fill={titleColor}>
      {title}
    </Drawing.Text>
  ) : null;
  const renderArrowHead = (tone: SceneTone) => {
    const arrowheadId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  };
  const arrowHeads = map(tones, renderArrowHead);
  const renderGraphArrow = (arrow: SceneArrow) => {
    const tone = arrow.tone ?? "base";
    const arrowWidth = arrow.tone && arrow.tone !== "base" ? 4.5 : 3;
    const arrowDash = arrow.isDashed ? "0.04 0.03" : "1";
    const arrowDashOffset = arrow.isDashed ? 0 : 1 - arrow.progress;
    const arrowOpacity = arrow.isDashed ? arrow.progress : 1;
    const arrowHead = arrow.progress > 0.96 ? `url(#${uniqueIdentifier}-${tone})` : undefined;
    const arrowLineKey = `${arrow.x}-${arrow.y}`;
    return (
      <Drawing.Path
        key={arrowLineKey}
        d={arrowPath(at[arrow.x], at[arrow.y], arrow.x === arrow.y)}
        {...MINI_GRAPH.arrowLine}
        stroke={TONE_HEX[tone]}
        strokeWidth={arrowWidth}
        strokeDasharray={arrowDash}
        strokeDashoffset={arrowDashOffset}
        opacity={arrowOpacity}
        markerEnd={arrowHead}
      />
    );
  };
  const graphArrows = map(arrows, renderGraphArrow);

  const stampGroupTransform = `translate(${x + width / 2}, ${y + height + 34})`;
  const stampPlate = { x: -width / 2 + 24, width: width - 48 };
  const graphStamp = stamp ? (
    <Drawing.Group opacity={stampOpacity} transform={stampGroupTransform}>
      <Drawing.Rectangle {...stampPlate} {...MINI_GRAPH.stampPlate} stroke={TONE_HEX[stampTone]} />
      <Drawing.Text {...MINI_GRAPH.stampText} fill={TONE_HEX[stampTone]}>
        {stamp}
      </Drawing.Text>
    </Drawing.Group>
  ) : null;
  return (
    <Drawing.Group>
      {graphTitle}
      <Drawing.Canvas x={x} y={y} width={width} height={height} {...MINI_GRAPH.canvas}>
        <Drawing.Definitions>{arrowHeads}</Drawing.Definitions>
        {graphArrows}
        <GraphNodes ids={ids} at={at} />
      </Drawing.Canvas>
      {graphStamp}
    </Drawing.Group>
  );
}
