"use client";

import React from "react";
import { constant, filter, includes, indexOf, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { ClothSvg } from "./function-graph-scene-cloth";
import { FUNCTION_GRAPH_VIEW, HUE, exampleOf, list } from "./function-graph-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface IsInSubsetCandidateInput {
  x: string;
}

interface CreateClothDotInput {
  x: string;
  y: string;
}

interface RenderResultLineInput {
  color: string;
  progress: number;
  text: string;
}

const X = 120;
const Y = 40;
const CELL = 50;
const TAG_X = 420;

const IMAGE_SCENE_GUIDE = { x2: X - 14, stroke: HUE.gold, strokeWidth: "2.5", strokeDasharray: "6 4" } as const;

const renderResultLine = ({ color, progress, text }: RenderResultLineInput, index: number) => {
  const lineSize = index < 3 ? 21 : 16;
  const lineWeight = index < 3 ? "bold" : "normal";
  const resultLineKey = `tag-${index}`;
  const resultLineY = 88 + index * 52;
  return (
    <text
      key={resultLineKey}
      x={TAG_X}
      y={resultLineY}
      fill={color}
      fontSize={lineSize}
      fontWeight={lineWeight}
      opacity={progress}
    >
      {text}
    </text>
  );
};

/** Babak 3: choose C, keep only its dots (f↾C), light the rows they reach (f[C]); then C grows into A and f[A] is the range. */
export function ImageScene({ frame, labels }: ActionProps) {
  const { columns, rows, dots } = exampleOf(labels);
  const subset = list(labels.subset, "b,h");
  const isWhole = frame > 74;
  const isInSubset = (column: string) => isWhole || includes(subset, column);
  const isInSubsetCandidate = ({ x }: IsInSubsetCandidateInput) => isInSubset(x);
  const kept = filter(dots, isInSubsetCandidate);
  const hit = uniq(map(kept, "y"));
  const choose = grow(frame, 12, 24);
  const cut = grow(frame, 26, 38);
  const light = grow(frame, 42, 54);
  const clothHeight = rows.length * CELL;
  const rowY = (row: string) => Y + clothHeight - indexOf(rows, row) * CELL - CELL / 2;
  const columnX = (column: string) => X + indexOf(columns, column) * CELL + CELL / 2;

  const columnFill = (column: string) =>
    match({ isShown: choose > 0.5, isInside: isInSubset(column) })
      .with({ isShown: false }, constant(HUE.teal))
      .with({ isInside: true }, constant(HUE.gold))
      .otherwise(constant("rgba(246,240,228,0.3)"));

  const lines = [
    { text: labels.restrictTag, progress: grow(frame, 30, 42), color: HUE.gold },
    { text: labels.imageTag, progress: grow(frame, 48, 60), color: HUE.teal },
    { text: labels.rangeTag, progress: grow(frame, 80, 92), color: HUE.ink },
    { text: labels.rangeNote, progress: grow(frame, 90, 100), color: "rgba(246,240,228,0.75)" },
  ];

  const clothTitle = isWhole ? labels.wholeTitle : labels.subsetTitle;
  const createClothDot = (dot: CreateClothDotInput) => ({
    ...dot,
    progress: isInSubset(dot.x) ? 1 : 1 - cut * 0.6,
    tone: isInSubset(dot.x) || cut < 0.5 ? ("wax" as const) : ("ghost" as const),
  });
  const clothDots = map(dots, createClothDot);
  const renderKeptGuide = ({ x, y }: CreateClothDotInput) => {
    const guideKey = `ray-${x}`;
    const guideOpacity = light * 0.85;
    return (
      <Drawing.Line
        key={guideKey}
        x1={columnX(x)}
        y1={rowY(y)}
        {...IMAGE_SCENE_GUIDE}
        y2={rowY(y)}
        opacity={guideOpacity}
      />
    );
  };
  const keptGuides = map(kept, renderKeptGuide);
  const resultLines = map(lines, renderResultLine);
  const rowFill = (row: string) => (light > 0.5 && includes(hit, row) ? HUE.gold : HUE.brown);
  return (
    <Drawing.Canvas viewBox={FUNCTION_GRAPH_VIEW} style={FULL_SIZE}>
      <ClothSvg
        x={X}
        y={Y}
        cell={CELL}
        columns={columns}
        rows={rows}
        title={clothTitle}
        dots={clothDots}
        columnFill={columnFill}
        rowFill={rowFill}
      />
      {keptGuides}
      {resultLines}
    </Drawing.Canvas>
  );
}
