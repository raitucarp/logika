"use client";

import React from "react";
import { fromPairs, map, split } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { GraphSceneGraph } from "./graph-scene-graph";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

export const VIEW = "0 0 880 330";

export const idsOf = ({ harbors }: StageLabels) => split(harbors ?? "", ",");

const createEdge = (edge: string): [string, string] => {
  const [from = "", to = ""] = split(edge, ">");
  return [from, to];
};

/** The example edges, written "1>1,1>2,…" in the stage labels. */
export const edgesOf = ({ edges }: StageLabels) => map(split(edges ?? "", ","), createEdge);

export const drawAt = (index: number) => [25 + index * 15, 38 + index * 15] as const;

const DOTS_AND_ARROWS_SCENE = {
  dotsMap: { uniqueIdentifier: "grf-dots", x: 60, y: 36, width: 300 },
  legend: { fontSize: "26", fill: "#F6F0E4" },
  vertexText: { x: 440, y: 90 },
  edgeOpenText: { x: 440, y: 150 },
  edgeCloseText: { x: 760 },
  ifAndOnlyIfText: { x: 440, y: 290, fontSize: "20", fill: TONE_HEX.gold },
} as const;

/** Babak 1: harbours appear (V), lanes are drawn one by one while E fills with the same pairs. */
export function DotsAndArrowsScene({ frame, labels }: ActionProps) {
  const ids = idsOf(labels);
  const edges = edgesOf(labels);
  const toNodeOpacityEntry = (id: string, index: number): [string, number] => [
    id,
    grow(frame, index * 5, index * 5 + 10),
  ];
  const nodeOpacity = fromPairs(map(ids, toNodeOpacityEntry));
  const createArrow = ([x, y]: [string, string], index: number) => ({
    x,
    y,
    progress: grow(frame, ...drawAt(index)),
    tone: "teal" as const,
  });
  const arrows = map(edges, createArrow);
  const renderPairLabel = ([x, y]: [string, string], index: number) => {
    const pairTextKey = `${x}-${y}`;
    const pairText = {
      x: 525 + (index % 2) * 125,
      y: 150 + Math.floor(index / 2) * 44,
      opacity: grow(frame, drawAt(index)[1] - 4, drawAt(index)[1] + 4),
    };
    return (
      <Drawing.Text key={pairTextKey} {...pairText} fill={TONE_HEX.teal}>
        {`⟨${x}, ${y}⟩`}
      </Drawing.Text>
    );
  };
  const pairLabels = map(edges, renderPairLabel);
  const vertexTextOpacity = grow(frame, 8, 20);
  const edgeOpenTextOpacity = grow(frame, 20, 26);
  const edgeCloseText = {
    y: 150 + Math.floor((edges.length - 1) / 2) * 44,
    opacity: grow(frame, drawAt(edges.length - 1)[1], drawAt(edges.length - 1)[1] + 6),
  };
  const ifAndOnlyIfTextOpacity = grow(frame, 92, 104);
  return (
    <Drawing.Canvas viewBox={VIEW} style={FULL_SIZE}>
      <GraphSceneGraph
        {...DOTS_AND_ARROWS_SCENE.dotsMap}
        ids={ids}
        arrows={arrows}
        title={labels.mapTitle}
        nodeOpacity={nodeOpacity}
      />
      <Drawing.Group {...DOTS_AND_ARROWS_SCENE.legend}>
        <Drawing.Text {...DOTS_AND_ARROWS_SCENE.vertexText} opacity={vertexTextOpacity}>
          {labels.vertexLine}
        </Drawing.Text>
        <Drawing.Text {...DOTS_AND_ARROWS_SCENE.edgeOpenText} opacity={edgeOpenTextOpacity}>
          {labels.edgeOpen}
        </Drawing.Text>
        {pairLabels}
        <Drawing.Text {...DOTS_AND_ARROWS_SCENE.edgeCloseText} {...edgeCloseText}>
          {labels.edgeClose}
        </Drawing.Text>
        <Drawing.Text {...DOTS_AND_ARROWS_SCENE.ifAndOnlyIfText} opacity={ifAndOnlyIfTextOpacity}>
          {labels.iffLine}
        </Drawing.Text>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
