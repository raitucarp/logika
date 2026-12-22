"use client";

import React from "react";
import { map, zipObject } from "lodash-es";
import { GRAPH, arrowPath, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, type SceneArrow, type SceneTone } from "./prop-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

interface GraphSceneGraphProps {
  readonly uniqueIdentifier: string;
  /** Harbour ids in ring order; every id keeps its seat even while faded out. */
  readonly ids: readonly string[];
  readonly arrows: readonly SceneArrow[];
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly title?: string;
  /** 0 → 1 per harbour (missing = fully shown). */
  readonly nodeOpacity?: Record<string, number>;
  /** Harbour wearing a pulsing gold halo, and how strong it is. */
  readonly halo?: { id: string; opacity: number; tag?: string };
}

const TONES: SceneTone[] = ["base", "gold", "teal", "coral"];

const HALO_RING = {
  haloText: { textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "17", fontWeight: "bold" },
  haloCircle: { r: GRAPH.node + 10, fill: "none", stroke: TONE_HEX.gold, strokeWidth: "3", strokeDasharray: "6 5" },
} as const;

interface HaloRingProps {
  readonly centerX: number;
  readonly centerY: number;
  readonly opacity: number;
  readonly tag?: string;
}

/** The pulsing gold ring round one harbour, with its tag underneath. */
function HaloRing({ centerX, centerY, opacity, tag }: HaloRingProps) {
  const haloTextY = centerY + GRAPH.node + 30;
  const haloTag = tag ? (
    <text x={centerX} y={haloTextY} {...HALO_RING.haloText}>
      {tag}
    </text>
  ) : null;
  return (
    <g opacity={opacity}>
      <circle cx={centerX} cy={centerY} {...HALO_RING.haloCircle} />
      {haloTag}
    </g>
  );
}

const GRAPH_SCENE_GRAPH = {
  titleText: { textAnchor: "middle", fill: "#EBC163", fontSize: "19", fontWeight: "bold" },
  arrowLine: { pathLength: 1, fill: "none", strokeDasharray: "1" },
  ghost: { r: GRAPH.node, fill: "none", stroke: "rgba(148,163,184,0.45)", strokeWidth: "2", strokeDasharray: "4 4" },
  disc: { r: GRAPH.node, fill: "#13202e", stroke: "#49B6C6", strokeWidth: "3" },
  nodeText: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "21", fontWeight: "bold" },
  canvas: { viewBox: `0 0 ${GRAPH.width} ${GRAPH.height}`, overflow: "visible" },
} as const;

/** Harbour map for the animation: same geometry as the lab, with fading harbours and a halo. */
export function GraphSceneGraph({
  uniqueIdentifier,
  ids,
  arrows,
  x,
  y,
  width,
  title,
  nodeOpacity = {},
  halo,
}: GraphSceneGraphProps) {
  const height = (width * GRAPH.height) / GRAPH.width;
  const at = zipObject(ids, nodePositions(ids.length));
  const haloAt = halo ? at[halo.id] : undefined;

  const titleText = { x: x + width / 2, y: y - 6 };
  const graphTitle = title ? (
    <Drawing.Text {...titleText} {...GRAPH_SCENE_GRAPH.titleText}>
      {title}
    </Drawing.Text>
  ) : null;
  const renderArrowHead = (tone: SceneTone) => {
    const arrowheadId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  };
  const arrowHeads = map(TONES, renderArrowHead);
  const renderGraphArrow = (arrow: SceneArrow) => {
    const tone = arrow.tone ?? "base";
    const arrowWidth = tone === "base" ? 3 : 4.5;
    const arrowHead = arrow.progress > 0.96 ? `url(#${uniqueIdentifier}-${tone})` : undefined;
    const arrowLineKey = `${arrow.x}-${arrow.y}`;
    const arrowLineStrokeDashoffset = 1 - arrow.progress;
    return (
      <Drawing.Path
        key={arrowLineKey}
        d={arrowPath(at[arrow.x], at[arrow.y], arrow.x === arrow.y)}
        {...GRAPH_SCENE_GRAPH.arrowLine}
        stroke={TONE_HEX[tone]}
        strokeWidth={arrowWidth}
        strokeDashoffset={arrowLineStrokeDashoffset}
        markerEnd={arrowHead}
      />
    );
  };
  const graphArrows = map(arrows, renderGraphArrow);
  const haloRing = haloAt && halo ? <HaloRing {...halo} centerX={haloAt.x} centerY={haloAt.y} /> : null;
  const renderGraphNode = (id: string) => {
    const harborOpacity = nodeOpacity[id] ?? 1;
    const ghostOpacity = 1 - harborOpacity;
    const nodeTextY = at[id].y + 7;
    return (
      <Drawing.Group key={id}>
        <Drawing.Circle cx={at[id].x} cy={at[id].y} {...GRAPH_SCENE_GRAPH.ghost} opacity={ghostOpacity} />
        <Drawing.Group opacity={harborOpacity}>
          <Drawing.Circle cx={at[id].x} cy={at[id].y} {...GRAPH_SCENE_GRAPH.disc} />
          <Drawing.Text x={at[id].x} y={nodeTextY} {...GRAPH_SCENE_GRAPH.nodeText}>
            {id}
          </Drawing.Text>
        </Drawing.Group>
      </Drawing.Group>
    );
  };
  const graphNodes = map(ids, renderGraphNode);
  return (
    <Drawing.Group>
      {graphTitle}
      <Drawing.Canvas x={x} y={y} width={width} height={height} {...GRAPH_SCENE_GRAPH.canvas}>
        <Drawing.Definitions>{arrowHeads}</Drawing.Definitions>
        {graphArrows}
        {haloRing}
        {graphNodes}
      </Drawing.Canvas>
    </Drawing.Group>
  );
}
