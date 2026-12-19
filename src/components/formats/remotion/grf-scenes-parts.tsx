"use client";

import React from "react";
import { fromPairs, map, split } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { GrfSceneGraph } from "./grf-scene-graph";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

export const VIEW = "0 0 880 330";

export const idsOf = ({ harbors }: StageLabels) => split(harbors ?? "", ",");

/** The example edges, written "1>1,1>2,…" in the stage labels. */
export const edgesOf = ({ edges }: StageLabels) =>
  map(split(edges ?? "", ","), (edge): [string, string] => {
    const [from = "", to = ""] = split(edge, ">");
    return [from, to];
  });

export const drawAt = (i: number) => [25 + i * 15, 38 + i * 15] as const;

const DOTS_AND_ARROWS_SCENE = {
  dotsMap: { uid: "grf-dots", x: 60, y: 36, width: 300 },
  legend: { fontSize: "26", fill: "#F6F0E4" },
  vertexText: { x: 440, y: 90 },
  edgeOpenText: { x: 440, y: 150 },
  edgeCloseText: { x: 760 },
  iffText: { x: 440, y: 290, fontSize: "20", fill: TONE_HEX.gold },
} as const;

/** Babak 1: harbours appear (V), lanes are drawn one by one while E fills with the same pairs. */
export function DotsAndArrowsScene({ frame, t }: ActProps) {
  const ids = idsOf(t);
  const edges = edgesOf(t);
  const nodeOpacity = fromPairs(map(ids, (id, i) => [id, grow(frame, i * 5, i * 5 + 10)]));
  const arrows = map(edges, ([x, y], i) => ({ x, y, p: grow(frame, ...drawAt(i)), tone: "teal" as const }));
  const pairLabels = map(edges, ([x, y], i) => {
    const pairTextKey = `${x}-${y}`;
    const pairText = { x: 525 + (i % 2) * 125, y: 150 + Math.floor(i / 2) * 44, opacity: grow(frame, drawAt(i)[1] - 4, drawAt(i)[1] + 4) };
    return (
      <text key={pairTextKey} {...pairText} fill={TONE_HEX.teal}>
        {`⟨${x}, ${y}⟩`}
      </text>
    );
  });
  const vertexTextOpacity = grow(frame, 8, 20);
  const edgeOpenTextOpacity = grow(frame, 20, 26);
  const edgeCloseText = {
    y: 150 + Math.floor((edges.length - 1) / 2) * 44,
    opacity: grow(frame, drawAt(edges.length - 1)[1], drawAt(edges.length - 1)[1] + 6),
  };
  const iffTextOpacity = grow(frame, 92, 104);
  return (
    <svg viewBox={VIEW} style={FULL_SIZE}>
      <GrfSceneGraph {...DOTS_AND_ARROWS_SCENE.dotsMap} ids={ids} arrows={arrows} title={t.mapTitle} nodeOpacity={nodeOpacity} />
      <g {...DOTS_AND_ARROWS_SCENE.legend}>
        <text {...DOTS_AND_ARROWS_SCENE.vertexText} opacity={vertexTextOpacity}>
          {t.vertexLine}
        </text>
        <text {...DOTS_AND_ARROWS_SCENE.edgeOpenText} opacity={edgeOpenTextOpacity}>
          {t.edgeOpen}
        </text>
        {pairLabels}
        <text {...DOTS_AND_ARROWS_SCENE.edgeCloseText} {...edgeCloseText}>
          {t.edgeClose}
        </text>
        <text {...DOTS_AND_ARROWS_SCENE.iffText} opacity={iffTextOpacity}>
          {t.iffLine}
        </text>
      </g>
    </svg>
  );
}
