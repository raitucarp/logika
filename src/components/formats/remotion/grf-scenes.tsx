"use client";

import React from "react";
import { indexOf, map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { GrfSceneGraph } from "./grf-scene-graph";
import { FULL_SIZE, type ActProps } from "./stage-kit";
import { VIEW, idsOf, edgesOf, drawAt } from "./grf-scenes-parts";

const GRID_AND_GRAPH_SCENE = {
  heading: { fill: "#49B6C6", fontSize: "18", fontWeight: "bold", textAnchor: "middle" },
  cellBox: { rx: 8, fill: "#13202e", strokeWidth: "1.5" },
  litBox: { rx: 8, fill: TONE_HEX.coral },
  gridTitle: { textAnchor: "middle", fill: "#EBC163", fontSize: "19", fontWeight: "bold" },
  twoWay: { x: 455, y: 180, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "40" },
  graphMap: { uid: "grf-grid", x: 540, y: 40, width: 290 },
} as const;

/** Babak 2: the same E as cells of V × V on the left and as arrows on the right; each cell lights its arrow. */
export function GridAndGraphScene({ frame, t }: ActProps) {
  const ids = idsOf(t);
  const edges = edgesOf(t);
  const cell = 48;
  const ox = 120;
  const oy = 70;
  const litAt = (x: string, y: string) => {
    const i = indexOf(
      map(edges, (e) => `${e[0]}>${e[1]}`),
      `${x}>${y}`,
    );
    return i < 0 ? 0 : grow(frame, ...drawAt(i));
  };
  const harborHeadings = map(ids, (id, k) => {
    const headingKey = `h-${id}`;
    const columnText = { x: ox + k * cell + cell / 2, y: oy - 10 };
    const rowText = { x: ox - 18, y: oy + k * cell + cell / 2 + 6 };
    return (
      <g key={headingKey} {...GRID_AND_GRAPH_SCENE.heading}>
        <text {...columnText}>{id}</text>
        <text {...rowText}>{id}</text>
      </g>
    );
  });
  const gridCells = map(ids, (x, r) =>
    map(ids, (y, c) => {
      const lit = litAt(x, y);
      const cellStroke = r === c ? "rgba(235,193,99,0.6)" : "rgba(148,163,184,0.3)";
      const cellGroupKey = `${x}-${y}`;
      const cellBox = { x: ox + c * cell + 2, y: oy + r * cell + 2, width: cell - 4, height: cell - 4 };
      const litBox = { x: ox + c * cell + 2, y: oy + r * cell + 2, width: cell - 4, height: cell - 4, opacity: lit * 0.9 };
      return (
        <g key={cellGroupKey}>
          <rect {...cellBox} {...GRID_AND_GRAPH_SCENE.cellBox} stroke={cellStroke} />
          <rect {...litBox} {...GRID_AND_GRAPH_SCENE.litBox} />
        </g>
      );
    }),
  );
  const drawnArrows = map(edges, ([x, y], i) => ({ x, y, p: grow(frame, ...drawAt(i)), tone: "coral" as const }));
  const gridTitle = { x: ox + cell * 2, y: oy - 40 };
  const twoWayOpacity = grow(frame, 10, 24);
  return (
    <svg viewBox={VIEW} style={FULL_SIZE}>
      <text {...gridTitle} {...GRID_AND_GRAPH_SCENE.gridTitle}>
        {t.gridTitle}
      </text>
      {harborHeadings}
      {gridCells}
      <text {...GRID_AND_GRAPH_SCENE.twoWay} opacity={twoWayOpacity}>
        ⇄
      </text>
      <GrfSceneGraph {...GRID_AND_GRAPH_SCENE.graphMap} ids={ids} arrows={drawnArrows} title={t.graphTitle} />
    </svg>
  );
}

const VERTEX_SET_SCENE = {
  withLone: { uid: "grf-v", x: 70, y: 30, width: 280 },
  withoutLone: { uid: "grf-v2", x: 530, y: 30, width: 280 },
  stampGroup: { transform: "translate(440, 312)" },
  stampPlate: { x: -190, y: -20, width: 380, height: 34, rx: 17, fill: "rgba(15,23,42,0.85)", stroke: TONE_HEX.gold, strokeWidth: "2" },
  stampText: { y: 4, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "16", fontWeight: "bold" },
} as const;

/** Babak 3: one E, two vertex sets: harbour 4 stands alone in ⟨V, E⟩ and is absent from ⟨V′, E⟩. */
export function VertexSetScene({ frame, t }: ActProps) {
  const ids = idsOf(t);
  const lone = ids[ids.length - 1];
  const arrows = map(edgesOf(t), ([x, y]) => ({ x, y, p: 1 }));
  const pulse = 0.55 + 0.45 * Math.sin(frame / 5);
  const isolatedHalo = { id: lone, opacity: grow(frame, 10, 22) * pulse, tag: t.isolatedTag };
  const nodeOpacity = { [lone]: 1 - grow(frame, 24, 50) };
  const stampGroupOpacity = grow(frame, 70, 82);
  return (
    <svg viewBox={VIEW} style={FULL_SIZE}>
      <GrfSceneGraph {...VERTEX_SET_SCENE.withLone} ids={ids} arrows={arrows} title={t.leftTitle} halo={isolatedHalo} />
      <GrfSceneGraph {...VERTEX_SET_SCENE.withoutLone} ids={ids} arrows={arrows} title={t.rightTitle} nodeOpacity={nodeOpacity} />
      <g opacity={stampGroupOpacity} {...VERTEX_SET_SCENE.stampGroup}>
        <rect {...VERTEX_SET_SCENE.stampPlate} />
        <text {...VERTEX_SET_SCENE.stampText}>{t.stamp}</text>
      </g>
    </svg>
  );
}
