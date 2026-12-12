"use client";

import React from "react";
import { map, zipObject } from "lodash-es";
import { GRAPH, arrowPath, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { TONE_HEX, type SceneArrow, type SceneTone } from "./prop-scene-kit";

interface GrfSceneGraphProps {
  uid: string;
  /** Harbour ids in ring order; every id keeps its seat even while faded out. */
  ids: string[];
  arrows: SceneArrow[];
  x: number;
  y: number;
  width: number;
  title?: string;
  /** 0 → 1 per harbour (missing = fully shown). */
  nodeOpacity?: Record<string, number>;
  /** Harbour wearing a pulsing gold halo, and how strong it is. */
  halo?: { id: string; opacity: number; tag?: string };
}

const TONES: SceneTone[] = ["base", "gold", "teal", "coral"];

/** Harbour map for the animation: same geometry as the lab, with fading harbours and a halo. */
export function GrfSceneGraph({ uid, ids, arrows, x, y, width, title, nodeOpacity = {}, halo }: GrfSceneGraphProps) {
  const height = (width * GRAPH.height) / GRAPH.width;
  const at = zipObject(ids, nodePositions(ids.length));
  const haloAt = halo ? at[halo.id] : undefined;

  return (
    <g>
      {title && (
        <text x={x + width / 2} y={y - 6} textAnchor="middle" fill="#EBC163" fontSize="19" fontWeight="bold">{title}</text>
      )}
      <svg x={x} y={y} width={width} height={height} viewBox={`0 0 ${GRAPH.width} ${GRAPH.height}`} overflow="visible">
        <defs>
          {map(TONES, (tone) => (
            <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX[tone]} />
            </marker>
          ))}
        </defs>
        {map(arrows, (a) => {
          const tone = a.tone ?? "base";
          return (
            <path
              key={`${a.x}-${a.y}`}
              d={arrowPath(at[a.x], at[a.y], a.x === a.y)}
              pathLength={1}
              fill="none"
              stroke={TONE_HEX[tone]}
              strokeWidth={tone === "base" ? 3 : 4.5}
              strokeDasharray="1"
              strokeDashoffset={1 - a.p}
              markerEnd={a.p > 0.96 ? `url(#${uid}-${tone})` : undefined}
            />
          );
        })}
        {haloAt && halo && (
          <g opacity={halo.opacity}>
            <circle cx={haloAt.x} cy={haloAt.y} r={GRAPH.node + 10} fill="none" stroke={TONE_HEX.gold} strokeWidth="3" strokeDasharray="6 5" />
            {halo.tag && (
              <text x={haloAt.x} y={haloAt.y + GRAPH.node + 30} textAnchor="middle" fill={TONE_HEX.gold} fontSize="17" fontWeight="bold">{halo.tag}</text>
            )}
          </g>
        )}
        {map(ids, (id) => {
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
        })}
      </svg>
    </g>
  );
}
