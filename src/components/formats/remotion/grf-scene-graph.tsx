"use client";

import React from "react";
import { map, zipObject } from "lodash-es";
import { GRAPH, arrowPath, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { TONE_HEX, type SceneArrow, type SceneTone } from "./prop-scene-kit-parts";

interface GrfSceneGraphProps {
  readonly uid: string;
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

/** The pulsing gold ring round one harbour, with its tag underneath. */
function HaloRing({ cx, cy, opacity, tag }: { readonly cx: number; readonly cy: number; readonly opacity: number; readonly tag?: string }) {
  const haloTextY = cy + GRAPH.node + 30;
  const haloTag = tag ? (
    <text x={cx} y={haloTextY} {...HALO_RING.haloText}>
      {tag}
    </text>
  ) : null;
  return (
    <g opacity={opacity}>
      <circle cx={cx} cy={cy} {...HALO_RING.haloCircle} />
      {haloTag}
    </g>
  );
}

const GRF_SCENE_GRAPH = {
  titleText: { textAnchor: "middle", fill: "#EBC163", fontSize: "19", fontWeight: "bold" },
  arrowLine: { pathLength: 1, fill: "none", strokeDasharray: "1" },
  ghost: { r: GRAPH.node, fill: "none", stroke: "rgba(148,163,184,0.45)", strokeWidth: "2", strokeDasharray: "4 4" },
  disc: { r: GRAPH.node, fill: "#13202e", stroke: "#49B6C6", strokeWidth: "3" },
  nodeText: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "21", fontWeight: "bold" },
  canvas: { viewBox: `0 0 ${GRAPH.width} ${GRAPH.height}`, overflow: "visible" },
} as const;

/** Harbour map for the animation: same geometry as the lab, with fading harbours and a halo. */
export function GrfSceneGraph({ uid, ids, arrows, x, y, width, title, nodeOpacity = {}, halo }: GrfSceneGraphProps) {
  const height = (width * GRAPH.height) / GRAPH.width;
  const at = zipObject(ids, nodePositions(ids.length));
  const haloAt = halo ? at[halo.id] : undefined;

  const titleText = { x: x + width / 2, y: y - 6 };
  const graphTitle = title ? (
    <text {...titleText} {...GRF_SCENE_GRAPH.titleText}>
      {title}
    </text>
  ) : null;
  const arrowHeads = map(TONES, (tone) => {
    const arrowheadId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={arrowheadId} color={TONE_HEX[tone]} />;
  });
  const graphArrows = map(arrows, (a) => {
    const tone = a.tone ?? "base";
    const arrowWidth = tone === "base" ? 3 : 4.5;
    const arrowHead = a.p > 0.96 ? `url(#${uid}-${tone})` : undefined;
    const arrowLineKey = `${a.x}-${a.y}`;
    const arrowLineStrokeDashoffset = 1 - a.p;
    return (
      <path
        key={arrowLineKey}
        d={arrowPath(at[a.x], at[a.y], a.x === a.y)}
        {...GRF_SCENE_GRAPH.arrowLine}
        stroke={TONE_HEX[tone]}
        strokeWidth={arrowWidth}
        strokeDashoffset={arrowLineStrokeDashoffset}
        markerEnd={arrowHead}
      />
    );
  });
  const haloRing = haloAt && halo ? <HaloRing {...halo} cx={haloAt.x} cy={haloAt.y} /> : null;
  const graphNodes = map(ids, (id) => {
    const o = nodeOpacity[id] ?? 1;
    const ghostOpacity = 1 - o;
    const nodeTextY = at[id].y + 7;
    return (
      <g key={id}>
        <circle cx={at[id].x} cy={at[id].y} {...GRF_SCENE_GRAPH.ghost} opacity={ghostOpacity} />
        <g opacity={o}>
          <circle cx={at[id].x} cy={at[id].y} {...GRF_SCENE_GRAPH.disc} />
          <text x={at[id].x} y={nodeTextY} {...GRF_SCENE_GRAPH.nodeText}>
            {id}
          </text>
        </g>
      </g>
    );
  });
  return (
    <g>
      {graphTitle}
      <svg x={x} y={y} width={width} height={height} {...GRF_SCENE_GRAPH.canvas}>
        <defs>{arrowHeads}</defs>
        {graphArrows}
        {haloRing}
        {graphNodes}
      </svg>
    </g>
  );
}
