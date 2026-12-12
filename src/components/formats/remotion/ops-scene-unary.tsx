"use client";

import React from "react";
import { includes, map, split, take, zipObject } from "lodash-es";
import { GRAPH, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { MiniGraph, TONE_HEX, grow, type SceneArrow, type SceneTone } from "./prop-scene-kit";

export interface OpsSceneProps {
  frame: number;
  t: Record<string, string>;
}

export const OPS_VIEW = "0 0 880 330";
const PANEL_W = 240;
const PANEL_Y = 40;
const panelX = (i: number) => 30 + i * 290;

export const memberIds = (t: Record<string, string>) => take(split(t.members ?? "a,t,k,b", ","), 4);

/** Rings drawn round some members of a MiniGraph placed at (left, top). */
export function NodeRings({ ids, ringed, left, top, width, tone, p }: { ids: string[]; ringed: string[]; left: number; top: number; width: number; tone: SceneTone; p: number }) {
  const at = zipObject(ids, nodePositions(ids.length));
  const k = width / GRAPH.width;
  return (
    <g opacity={p}>
      {map(ringed, (id) => (
        <circle key={id} cx={left + at[id].x * k} cy={top + at[id].y * k} r={(GRAPH.node + 9) * k} fill="none" stroke={TONE_HEX[tone]} strokeWidth="3" strokeDasharray="6 4" />
      ))}
    </g>
  );
}

/** Babak 1: the same P flipped into P⁻¹, cut down to {t, k}, and applied to {a, k}. */
export function UnaryScene({ frame, t }: OpsSceneProps) {
  const ids = memberIds(t);
  const [a, t2, k, b] = ids;
  /** The morning boats P = {⟨a, t⟩, ⟨t, k⟩, ⟨k, b⟩} of the running example. */
  const base: [string, string][] = [[a, t2], [t2, k], [k, b]];
  const drawn = grow(frame, 4, 18);
  const flipOut = Math.min(drawn, 1 - grow(frame, 26, 40));
  const keepB = [t2, k];
  const cutP = Math.min(drawn, 1 - grow(frame, 52, 64));
  const fromC = [a, k];
  const converse: SceneArrow[] = [
    ...map(base, ([x, y]) => ({ x, y, p: flipOut })),
    ...map(base, ([x, y]) => ({ x: y, y: x, p: grow(frame, 32, 50), tone: "gold" as const })),
  ];
  const restricted: SceneArrow[] = map(base, ([x, y]) =>
    includes(keepB, x) && includes(keepB, y) ? { x, y, p: drawn, tone: "teal" as const } : { x, y, p: cutP, dashed: true }
  );
  const applied: SceneArrow[] = map(base, ([x, y]) => ({ x, y, p: drawn, tone: includes(fromC, x) && frame > 68 ? ("coral" as const) : undefined }));
  const panels = [
    { title: t.converseTitle, stamp: t.converseStamp, tone: "gold" as const, arrows: converse },
    { title: t.restrictTitle, stamp: t.restrictStamp, tone: "teal" as const, arrows: restricted },
    { title: t.imageTitle, stamp: t.imageStamp, tone: "coral" as const, arrows: applied },
  ];
  return (
    <svg viewBox={OPS_VIEW} style={{ width: "100%", height: "100%" }}>
      {map(panels, (p, i) => (
        <MiniGraph
          key={p.title ?? i}
          uid={`ops-unary-${i}`}
          ids={ids}
          arrows={p.arrows}
          x={panelX(i)}
          y={PANEL_Y}
          width={PANEL_W}
          title={p.title}
          stamp={p.stamp}
          stampTone={p.tone}
          stampOpacity={grow(frame, 84 + i * 6, 96 + i * 6)}
        />
      ))}
      <NodeRings ids={ids} ringed={keepB} left={panelX(1)} top={PANEL_Y} width={PANEL_W} tone="teal" p={grow(frame, 40, 52)} />
      <NodeRings ids={ids} ringed={fromC} left={panelX(2)} top={PANEL_Y} width={PANEL_W} tone="coral" p={grow(frame, 56, 68)} />
      <NodeRings ids={ids} ringed={[t2, b]} left={panelX(2)} top={PANEL_Y} width={PANEL_W} tone="gold" p={grow(frame, 72, 84)} />
      <text x={panelX(1) + PANEL_W / 2} y={PANEL_Y + 14} textAnchor="middle" fill={TONE_HEX.teal} fontSize="15" opacity={grow(frame, 44, 56)}>{t.restrictSet}</text>
      <text x={panelX(2) + PANEL_W / 2} y={PANEL_Y + 14} textAnchor="middle" fill={TONE_HEX.gold} fontSize="15" opacity={grow(frame, 74, 86)}>{t.imageResult}</text>
    </svg>
  );
}
