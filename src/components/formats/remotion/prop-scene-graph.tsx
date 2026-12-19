"use client";

import React from "react";
import { map, zipObject } from "lodash-es";
import { GRAPH, arrowPath, nodePositions, type Pt } from "@/components/formats/labs/prop-graph-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { type SceneTone, type SceneArrow, TONE_HEX } from "./prop-scene-kit-parts";

interface MiniGraphProps {
  readonly uid: string;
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
  readonly at: Readonly<Record<string, Pt>>;
}

/** The members on their ring. */
function GraphNodes({ ids, at }: GraphNodesProps) {
  const graphNodes = map(ids, (id) => {
    const nodeTextY = at[id].y + 7;
    return (
      <g key={id}>
        <circle cx={at[id].x} cy={at[id].y} {...MINI_GRAPH.nodeDisc} />
        <text x={at[id].x} y={nodeTextY} {...MINI_GRAPH.nodeText}>
          {id}
        </text>
      </g>
    );
  });
  return <>{graphNodes}</>;
}

/** A small stall graph (same geometry as the lab) placed inside a scene, with a title and a verdict stamp. */
export function MiniGraph({
  uid,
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
    <text {...titleText} {...MINI_GRAPH.titleText} fill={titleColor}>
      {title}
    </text>
  ) : null;
  const arrowHeads = map(tones, (tone) => {
    const arrowheadId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  });
  const graphArrows = map(arrows, (a) => {
    const tone = a.tone ?? "base";
    const arrowWidth = a.tone && a.tone !== "base" ? 4.5 : 3;
    const arrowDash = a.isDashed ? "0.04 0.03" : "1";
    const arrowDashOffset = a.isDashed ? 0 : 1 - a.p;
    const arrowOpacity = a.isDashed ? a.p : 1;
    const arrowHead = a.p > 0.96 ? `url(#${uid}-${tone})` : undefined;
    const arrowLineKey = `${a.x}-${a.y}`;
    return (
      <path
        key={arrowLineKey}
        d={arrowPath(at[a.x], at[a.y], a.x === a.y)}
        {...MINI_GRAPH.arrowLine}
        stroke={TONE_HEX[tone]}
        strokeWidth={arrowWidth}
        strokeDasharray={arrowDash}
        strokeDashoffset={arrowDashOffset}
        opacity={arrowOpacity}
        markerEnd={arrowHead}
      />
    );
  });

  const stampGroupTransform = `translate(${x + width / 2}, ${y + height + 34})`;
  const stampPlate = { x: -width / 2 + 24, width: width - 48 };
  const graphStamp = stamp ? (
    <g opacity={stampOpacity} transform={stampGroupTransform}>
      <rect {...stampPlate} {...MINI_GRAPH.stampPlate} stroke={TONE_HEX[stampTone]} />
      <text {...MINI_GRAPH.stampText} fill={TONE_HEX[stampTone]}>
        {stamp}
      </text>
    </g>
  ) : null;
  return (
    <g>
      {graphTitle}
      <svg x={x} y={y} width={width} height={height} {...MINI_GRAPH.canvas}>
        <defs>{arrowHeads}</defs>
        {graphArrows}
        <GraphNodes ids={ids} at={at} />
      </svg>
      {graphStamp}
    </g>
  );
}
