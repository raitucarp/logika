"use client";

import React from "react";
import { indexOf, map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { GraphSceneGraph } from "./graph-scene-graph";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { VIEW, idsOf, edgesOf, drawAt } from "./graph-scenes-parts";
import * as Drawing from "@/components/ui/Drawing";

const GRID_AND_GRAPH_SCENE = {
  heading: { fill: "#49B6C6", fontSize: "18", fontWeight: "bold", textAnchor: "middle" },
  cellBox: { rx: 8, fill: "#13202e", strokeWidth: "1.5" },
  litBox: { rx: 8, fill: TONE_HEX.coral },
  gridTitle: { textAnchor: "middle", fill: "#EBC163", fontSize: "19", fontWeight: "bold" },
  twoWay: { x: 455, y: 180, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "40" },
  graphMap: { uniqueIdentifier: "grf-grid", x: 540, y: 40, width: 290 },
} as const;

const toEdgeKey = (edge: [string, string]) => `${edge[0]}>${edge[1]}`;

/** Babak 2: the same E as cells of V × V on the left and as arrows on the right; each cell lights its arrow. */
export function GridAndGraphScene({ frame, labels }: ActionProps) {
  const ids = idsOf(labels);
  const edges = edgesOf(labels);
  const cell = 48;
  const gridLeft = 120;
  const gridTop = 70;
  const litAt = (x: string, y: string) => {
    const index = indexOf(map(edges, toEdgeKey), `${x}>${y}`);
    return index < 0 ? 0 : grow(frame, ...drawAt(index));
  };
  const renderHarborHeading = (id: string, index: number) => {
    const headingKey = `h-${id}`;
    const columnText = { x: gridLeft + index * cell + cell / 2, y: gridTop - 10 };
    const rowText = { x: gridLeft - 18, y: gridTop + index * cell + cell / 2 + 6 };
    return (
      <Drawing.Group key={headingKey} {...GRID_AND_GRAPH_SCENE.heading}>
        <Drawing.Text {...columnText}>{id}</Drawing.Text>
        <Drawing.Text {...rowText}>{id}</Drawing.Text>
      </Drawing.Group>
    );
  };
  const harborHeadings = map(ids, renderHarborHeading);
  const createGridCell = (x: string, index: number) => {
    const renderId = (y: string, otherIndex: number) => {
      const lit = litAt(x, y);
      const cellStroke = index === otherIndex ? "rgba(235,193,99,0.6)" : "rgba(148,163,184,0.3)";
      const cellGroupKey = `${x}-${y}`;
      const cellBox = {
        x: gridLeft + otherIndex * cell + 2,
        y: gridTop + index * cell + 2,
        width: cell - 4,
        height: cell - 4,
      };
      const litBox = {
        x: gridLeft + otherIndex * cell + 2,
        y: gridTop + index * cell + 2,
        width: cell - 4,
        height: cell - 4,
        opacity: lit * 0.9,
      };
      return (
        <Drawing.Group key={cellGroupKey}>
          <Drawing.Rectangle {...cellBox} {...GRID_AND_GRAPH_SCENE.cellBox} stroke={cellStroke} />
          <Drawing.Rectangle {...litBox} {...GRID_AND_GRAPH_SCENE.litBox} />
        </Drawing.Group>
      );
    };
    return map(ids, renderId);
  };
  const gridCells = map(ids, createGridCell);
  const createDrawnArrow = ([x, y]: [string, string], index: number) => ({
    x,
    y,
    progress: grow(frame, ...drawAt(index)),
    tone: "coral" as const,
  });
  const drawnArrows = map(edges, createDrawnArrow);
  const gridTitle = { x: gridLeft + cell * 2, y: gridTop - 40 };
  const twoWayOpacity = grow(frame, 10, 24);
  return (
    <Drawing.Canvas viewBox={VIEW} style={FULL_SIZE}>
      <Drawing.Text {...gridTitle} {...GRID_AND_GRAPH_SCENE.gridTitle}>
        {labels.gridTitle}
      </Drawing.Text>
      {harborHeadings}
      {gridCells}
      <Drawing.Text {...GRID_AND_GRAPH_SCENE.twoWay} opacity={twoWayOpacity}>
        ⇄
      </Drawing.Text>
      <GraphSceneGraph {...GRID_AND_GRAPH_SCENE.graphMap} ids={ids} arrows={drawnArrows} title={labels.graphTitle} />
    </Drawing.Canvas>
  );
}

const VERTEX_SET_SCENE = {
  withLone: { uniqueIdentifier: "grf-v", x: 70, y: 30, width: 280 },
  withoutLone: { uniqueIdentifier: "grf-v2", x: 530, y: 30, width: 280 },
  stampGroup: { transform: "translate(440, 312)" },
  stampPlate: {
    x: -190,
    y: -20,
    width: 380,
    height: 34,
    rx: 17,
    fill: "rgba(15,23,42,0.85)",
    stroke: TONE_HEX.gold,
    strokeWidth: "2",
  },
  stampText: { y: 4, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "16", fontWeight: "bold" },
} as const;

const createArrow = ([x, y]: [string, string]) => ({ x, y, progress: 1 });

/** Babak 3: one E, two vertex sets: harbour 4 stands alone in ⟨V, E⟩ and is absent from ⟨V′, E⟩. */
export function VertexSetScene({ frame, labels }: ActionProps) {
  const ids = idsOf(labels);
  const lone = ids[ids.length - 1];
  const arrows = map(edgesOf(labels), createArrow);
  const pulse = 0.55 + 0.45 * Math.sin(frame / 5);
  const isolatedHalo = { id: lone, opacity: grow(frame, 10, 22) * pulse, tag: labels.isolatedTag };
  const nodeOpacity = { [lone]: 1 - grow(frame, 24, 50) };
  const stampGroupOpacity = grow(frame, 70, 82);
  return (
    <Drawing.Canvas viewBox={VIEW} style={FULL_SIZE}>
      <GraphSceneGraph
        {...VERTEX_SET_SCENE.withLone}
        ids={ids}
        arrows={arrows}
        title={labels.leftTitle}
        halo={isolatedHalo}
      />
      <GraphSceneGraph
        {...VERTEX_SET_SCENE.withoutLone}
        ids={ids}
        arrows={arrows}
        title={labels.rightTitle}
        nodeOpacity={nodeOpacity}
      />
      <Drawing.Group opacity={stampGroupOpacity} {...VERTEX_SET_SCENE.stampGroup}>
        <Drawing.Rectangle {...VERTEX_SET_SCENE.stampPlate} />
        <Drawing.Text {...VERTEX_SET_SCENE.stampText}>{labels.stamp}</Drawing.Text>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
