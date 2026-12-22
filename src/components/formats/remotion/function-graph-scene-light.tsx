"use client";

import React from "react";
import { constant, countBy, filter, indexOf, map, split } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./function-graph-scene-kit";
import { ClothSvg } from "./function-graph-scene-cloth";
import { FUNCTION_GRAPH_VIEW, HUE, exampleOf } from "./function-graph-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface IsNotEmptyColumnInput {
  x: string;
}

interface RenderClothPanelInput {
  dots: { x: string; y: string }[];
  isMet: boolean;
  title: string;
  stamp: string;
}

interface CreateClothDotInput {
  x: string;
  y: string;
}

const CELL = 40;
const Y = 56;
const X = [90, 385, 680];
const SWEEP_FROM = 18;
const SWEEP_STEP = 14;

const UNSCANNED_HUE = "rgba(246,240,228,0.35)";
const countHue = (dotCount: number) =>
  match(dotCount).with(0, constant(HUE.warn)).with(1, constant(HUE.teal)).otherwise(constant(HUE.gold));

const LIGHT_SCENE = {
  beam: { y: Y - 4, width: CELL, fill: "#FFE2A8" },
  verdict: { y: 262 },
} as const;

/** Babak 2: a lamp sweeps behind three cloths; the column with two dots and the empty column fail the test. */
export function LightScene({ frame, labels }: ActionProps) {
  const { columns, rows, dots } = exampleOf(labels);
  const [deltaX, deltaY] = split(labels.doubleDot ?? "k>s", ">");
  const emptyColumn = labels.emptyColumn ?? columns[columns.length - 1];
  const isNotEmptyColumn = ({ x }: IsNotEmptyColumnInput) => x !== emptyColumn;
  const cloths = [
    { title: labels.okTitle, dots, stamp: labels.okStamp, isMet: true },
    { title: labels.doubleTitle, dots: [...dots, { x: deltaX, y: deltaY }], stamp: labels.doubleStamp, isMet: false },
    { title: labels.emptyTitle, dots: filter(dots, isNotEmptyColumn), stamp: labels.emptyStamp, isMet: false },
  ];
  const scanned = (column: string) => frame > SWEEP_FROM + indexOf(columns, column) * SWEEP_STEP + SWEEP_STEP / 2;
  const beamColumn = Math.min(columns.length - 1, Math.max(0, Math.floor((frame - SWEEP_FROM) / SWEEP_STEP)));
  const beamOn =
    grow(frame, SWEEP_FROM - 6, SWEEP_FROM) *
    (1 - grow(frame, SWEEP_FROM + columns.length * SWEEP_STEP, SWEEP_FROM + columns.length * SWEEP_STEP + 8));
  const renderClothPanel = ({ dots, isMet, title, stamp }: RenderClothPanelInput, index: number) => {
    const counts = countBy(dots, "x");
    const bad = (column: string) => (counts[column] ?? 0) !== 1;
    const createClothDot = (dot: CreateClothDotInput) => ({
      ...dot,
      progress: 1,
      tone: scanned(dot.x) && bad(dot.x) ? ("warn" as const) : ("wax" as const),
    });
    const clothDots = map(dots, createClothDot);
    const columnFill = (column: string) => (scanned(column) ? countHue(counts[column] ?? 0) : UNSCANNED_HUE);
    const stampColor = isMet ? HUE.teal : HUE.warn;
    const beam = { x: X[index] + beamColumn * CELL, height: rows.length * CELL + 8, opacity: 0.35 * beamOn };
    const verdict = {
      x: X[index] + (columns.length * CELL) / 2,
      progress: grow(frame, 82 + index * 5, 92 + index * 5),
    };
    const panelKey = title ?? index;
    return (
      <Drawing.Group key={panelKey}>
        <ClothSvg
          x={X[index]}
          y={Y}
          cell={CELL}
          columns={columns}
          rows={rows}
          title={title}
          dots={clothDots}
          columnFill={columnFill}
        />
        <Drawing.Rectangle {...beam} {...LIGHT_SCENE.beam} />
        <Stamp {...verdict} {...LIGHT_SCENE.verdict} text={stamp} color={stampColor} />
      </Drawing.Group>
    );
  };

  const clothPanels = map(cloths, renderClothPanel);
  return (
    <Drawing.Canvas viewBox={FUNCTION_GRAPH_VIEW} style={FULL_SIZE}>
      {clothPanels}
    </Drawing.Canvas>
  );
}
