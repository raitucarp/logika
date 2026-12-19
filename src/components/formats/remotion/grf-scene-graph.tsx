"use client";

import React from "react";
import { map, zipObject } from "lodash-es";
import { GRAPH, arrowPath, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { TONE_HEX, type SceneArrow, type SceneTone } from "./prop-scene-kit";

interface GrfSceneGraphProps {
  readonly uid: string;
  /** Harbour ids in ring order; every id keeps its seat even while faded out. */
  readonly ids: string[];
  readonly arrows: SceneArrow[];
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

/** The pulsing gold ring round one harbour, with its tag underneath. */
function HaloRing({ cx, cy, opacity, tag }: { readonly cx: number; readonly cy: number; readonly opacity: number; readonly tag?: string }) {
  const haloTag = tag ? <text x={cx} y={cy + GRAPH.node + 30} textAnchor="middle" fill={TONE_HEX.gold} fontSize="17" fontWeight="bold">{tag}</text> : null;
  return (
    <g opacity={opacity}>
      <circle cx={cx} cy={cy} r={GRAPH.node + 10} fill="none" stroke={TONE_HEX.gold} strokeWidth="3" strokeDasharray="6 5" />
      {haloTag}
    </g>
  );
}

/** Harbour map for the animation: same geometry as the lab, with fading harbours and a halo. */
export function GrfSceneGraph({ uid, ids, arrows, x, y, width, title, nodeOpacity = {}, halo }: GrfSceneGraphProps) {
  const height = (width * GRAPH.height) / GRAPH.width;
  const at = zipObject(ids, nodePositions(ids.length));
  const haloAt = halo ? at[halo.id] : undefined;

  const graphTitle = title ? <text x={x + width / 2} y={y - 6} textAnchor="middle" fill="#EBC163" fontSize="19" fontWeight="bold">{title}</text> : null;
  const arrowHeads = map(TONES, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX[tone]} />
    </marker>
  ));
  const graphArrows = map(arrows, (a) => {
    const tone = a.tone ?? "base";
    const arrowWidth = tone === "base" ? 3 : 4.5;
    const arrowHead = a.p > 0.96 ? `url(#${uid}-${tone})` : undefined;
    return (
      <path
        key={`${a.x}-${a.y}`}
        d={arrowPath(at[a.x], at[a.y], a.x === a.y)}
        pathLength={1}
        fill="none"
        stroke={TONE_HEX[tone]}
        strokeWidth={arrowWidth}
        strokeDasharray="1"
        strokeDashoffset={1 - a.p}
        markerEnd={arrowHead}
      />
    );
  });
  const haloRing = haloAt && halo ? <HaloRing {...halo} cx={haloAt.x} cy={haloAt.y} /> : null;
  const graphNodes = map(ids, (id) => {
    const o = nodeOpacity[id] ?? 1;
    return (
      <g key={id}>
        <circle cx={at[id].x} cy={at[id].y} r={GRAPH.node} fill="none" stroke="rgba(148,163,184,0.45)" strokeWidth="2" strokeDasharray="4 4" opacity={1 - o} />
        <g opacity={o}>
          <circle cx={at[id].x} cy={at[id].y} r={GRAPH.node} fill="#13202e" stroke="#49B6C6" strokeWidth="3" />
          <text x={at[id].x} y={at[id].y + 7} textAnchor="middle" fill="#F6F0E4" fontSize="21" fontWeight="bold">{id}</text>
        </g>
      </g>
    );
  });
  return (
    <g>
      {graphTitle}
      <svg x={x} y={y} width={width} height={height} viewBox={`0 0 ${GRAPH.width} ${GRAPH.height}`} overflow="visible">
        <defs>
          {arrowHeads}
        </defs>
        {graphArrows}
        {haloRing}
        {graphNodes}
      </svg>
    </g>
  );
}
