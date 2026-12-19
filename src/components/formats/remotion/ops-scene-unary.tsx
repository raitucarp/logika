"use client";

import React from "react";
import { includes, map, split, take, zipObject } from "lodash-es";
import { GRAPH, nodePositions } from "@/components/formats/labs/prop-graph-geometry";
import { MiniGraph } from "./prop-scene-graph";
import { TONE_HEX, grow, type SceneArrow, type SceneTone } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

export const OPS_VIEW = "0 0 880 330";
const PANEL_W = 240;
const PANEL_Y = 40;
const panelX = (i: number) => 30 + i * 290;

export const memberIds = ({ members }: StageLabels) => take(split(members ?? "a,t,k,b", ","), 4);

const NODE_RINGS_RING_CIRCLE = { fill: "none", strokeWidth: "3", strokeDasharray: "6 4" } as const;

/** Rings drawn round some members of a MiniGraph placed at (left, top). */
export function NodeRings({
  ids,
  ringed,
  left,
  top,
  width,
  tone,
  p,
}: {
  readonly ids: string[];
  readonly ringed: string[];
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly tone: SceneTone;
  readonly p: number;
}) {
  const at = zipObject(ids, nodePositions(ids.length));
  const k = width / GRAPH.width;
  const nodeRings = map(ringed, (id) => {
    const ringCircleRadius = (GRAPH.node + 9) * k;
    return (
      <circle
        key={id}
        cx={left + at[id].x * k}
        cy={top + at[id].y * k}
        r={ringCircleRadius}
        {...NODE_RINGS_RING_CIRCLE}
        stroke={TONE_HEX[tone]}
      />
    );
  });
  return <g opacity={p}>{nodeRings}</g>;
}

const UNARY_SCENE = {
  restrictRings: { left: panelX(1), top: PANEL_Y, width: PANEL_W, tone: "teal" },
  applyRings: { left: panelX(2), top: PANEL_Y, width: PANEL_W, tone: "coral" },
  resultRings: { left: panelX(2), top: PANEL_Y, width: PANEL_W, tone: "gold" },
  restrictText: { x: panelX(1) + PANEL_W / 2, y: PANEL_Y + 14, textAnchor: "middle", fill: TONE_HEX.teal, fontSize: "15" },
  resultText: { x: panelX(2) + PANEL_W / 2, y: PANEL_Y + 14, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "15" },
} as const;

/** Babak 1: the same P flipped into P⁻¹, cut down to {t, k}, and applied to {a, k}. */
export function UnaryScene({ frame, t }: ActProps) {
  const ids = memberIds(t);
  const [a, t2, k, b] = ids;
  /** The morning boats P = {⟨a, t⟩, ⟨t, k⟩, ⟨k, b⟩} of the running example. */
  const base: [string, string][] = [
    [a, t2],
    [t2, k],
    [k, b],
  ];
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
    includes(keepB, x) && includes(keepB, y) ? { x, y, p: drawn, tone: "teal" as const } : { x, y, p: cutP, isDashed: true },
  );
  const applied: SceneArrow[] = map(base, ([x, y]) => ({
    x,
    y,
    p: drawn,
    tone: includes(fromC, x) && frame > 68 ? ("coral" as const) : undefined,
  }));
  const panels = [
    { title: t.converseTitle, stamp: t.converseStamp, tone: "gold" as const, arrows: converse },
    { title: t.restrictTitle, stamp: t.restrictStamp, tone: "teal" as const, arrows: restricted },
    { title: t.imageTitle, stamp: t.imageStamp, tone: "coral" as const, arrows: applied },
  ];
  const operationPanels = map(panels, ({ title, arrows, stamp, tone }, i) => {
    const panelMap = { uid: `ops-unary-${i}`, x: panelX(i), stampOpacity: grow(frame, 84 + i * 6, 96 + i * 6) };
    return (
      <MiniGraph
        key={title ?? i}
        {...panelMap}
        ids={ids}
        arrows={arrows}
        y={PANEL_Y}
        width={PANEL_W}
        title={title}
        stamp={stamp}
        stampTone={tone}
      />
    );
  });
  const restrictRingsP = grow(frame, 40, 52);
  const applyRingsP = grow(frame, 56, 68);
  const resultRingsP = grow(frame, 72, 84);
  const restrictTextOpacity = grow(frame, 44, 56);
  const resultTextOpacity = grow(frame, 74, 86);
  return (
    <svg viewBox={OPS_VIEW} style={FULL_SIZE}>
      {operationPanels}
      <NodeRings ids={ids} ringed={keepB} {...UNARY_SCENE.restrictRings} p={restrictRingsP} />
      <NodeRings ids={ids} ringed={fromC} {...UNARY_SCENE.applyRings} p={applyRingsP} />
      <NodeRings ids={ids} ringed={[t2, b]} {...UNARY_SCENE.resultRings} p={resultRingsP} />
      <text {...UNARY_SCENE.restrictText} opacity={restrictTextOpacity}>
        {t.restrictSet}
      </text>
      <text {...UNARY_SCENE.resultText} opacity={resultTextOpacity}>
        {t.imageResult}
      </text>
    </svg>
  );
}
