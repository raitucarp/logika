"use client";

import React from "react";
import { interpolate } from "remotion";
import { map, zipObject } from "lodash-es";
import { match } from "ts-pattern";
import { GRAPH, arcMid, arrowPath, nodePositions } from "@/components/formats/labs/prop-graph-geometry";

export type SceneTone = "base" | "gold" | "teal" | "coral";

export interface SceneArrow {
  x: string;
  y: string;
  /** Drawing progress 0 → 1. */
  p: number;
  tone?: SceneTone;
  dashed?: boolean;
}

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 → 1 between two frames. */
export const grow = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], CLAMP);

export const TONE_HEX: Record<SceneTone, string> = {
  base: "#F6F0E4",
  gold: "#EBC163",
  teal: "#49B6C6",
  coral: "#F06449",
};

interface MiniGraphProps {
  uid: string;
  ids: string[];
  arrows: SceneArrow[];
  x: number;
  y: number;
  width: number;
  title?: string;
  titleColor?: string;
  stamp?: string;
  stampOpacity?: number;
  stampTone?: SceneTone;
}

/** A small stall graph (same geometry as the lab) placed inside a scene, with a title and a verdict stamp. */
export function MiniGraph({ uid, ids, arrows, x, y, width, title, titleColor = "#EBC163", stamp, stampOpacity = 0, stampTone = "teal" }: MiniGraphProps) {
  const height = (width * GRAPH.height) / GRAPH.width;
  const at = zipObject(ids, nodePositions(ids.length));
  const tones: SceneTone[] = ["base", "gold", "teal", "coral"];

  return (
    <g>
      {title && (
        <text x={x + width / 2} y={y - 6} textAnchor="middle" fill={titleColor} fontSize="19" fontWeight="bold">{title}</text>
      )}
      <svg x={x} y={y} width={width} height={height} viewBox={`0 0 ${GRAPH.width} ${GRAPH.height}`} overflow="visible">
        <defs>
          {map(tones, (tone) => (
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
              strokeWidth={a.tone && a.tone !== "base" ? 4.5 : 3}
              strokeDasharray={a.dashed ? "0.04 0.03" : "1"}
              strokeDashoffset={a.dashed ? 0 : 1 - a.p}
              opacity={a.dashed ? a.p : 1}
              markerEnd={a.p > 0.96 ? `url(#${uid}-${tone})` : undefined}
            />
          );
        })}
        {map(ids, (id) => (
          <g key={id}>
            <circle cx={at[id].x} cy={at[id].y} r={GRAPH.node} fill="#13202e" stroke="#49B6C6" strokeWidth="3" />
            <text x={at[id].x} y={at[id].y + 7} textAnchor="middle" fill="#F6F0E4" fontSize="21" fontStyle="italic" fontWeight="bold">{id}</text>
          </g>
        ))}
      </svg>
      {stamp && (
        <g opacity={stampOpacity} transform={`translate(${x + width / 2}, ${y + height + 34})`}>
          <rect x={-width / 2 + 24} y={-18} width={width - 48} height={32} rx={16} fill="rgba(15,23,42,0.85)" stroke={TONE_HEX[stampTone]} strokeWidth="2" />
          <text y={5} textAnchor="middle" fill={TONE_HEX[stampTone]} fontSize="16" fontWeight="bold">{stamp}</text>
        </g>
      )}
    </g>
  );
}

/** Scene coordinates of the middle of arrow ⟨x, y⟩ inside a MiniGraph placed at (left, top) with the given width. */
export function arrowMidIn(ids: string[], from: string, to: string, left: number, top: number, width: number) {
  const at = zipObject(ids, nodePositions(ids.length));
  const mid = arcMid(at[from], at[to]);
  const k = width / GRAPH.width;
  return { cx: left + mid.x * k, cy: top + mid.y * k };
}

/** A red cross drawn over a forbidden arrow. */
export function Cross({ cx, cy, p }: { cx: number; cy: number; p: number }) {
  const s = 14 * p;
  return match(p > 0)
    .with(true, () => (
      <path d={`M${cx - s} ${cy - s} L${cx + s} ${cy + s} M${cx + s} ${cy - s} L${cx - s} ${cy + s}`} stroke={TONE_HEX.coral} strokeWidth="5" strokeLinecap="round" />
    ))
    .otherwise(() => null);
}
