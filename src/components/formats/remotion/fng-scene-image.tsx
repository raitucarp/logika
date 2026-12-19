"use client";

import React from "react";
import { filter, includes, indexOf, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { ClothSvg } from "./fng-scene-cloth";
import { FNG_VIEW, HUE, exampleOf, list } from "./fng-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X = 120;
const Y = 40;
const CELL = 50;
const TAG_X = 420;

const IMAGE_SCENE_GUIDE = { x2: X - 14, stroke: HUE.gold, strokeWidth: "2.5", strokeDasharray: "6 4" } as const;

/** Babak 3: choose C, keep only its dots (f↾C), light the rows they reach (f[C]); then C grows into A and f[A] is the range. */
export function ImageScene({ frame, t }: ActProps) {
  const { cols, rows, dots } = exampleOf(t);
  const subset = list(t.subset, "b,h");
  const isWhole = frame > 74;
  const inC = (c: string) => isWhole || includes(subset, c);
  const kept = filter(dots, ({ x }) => inC(x));
  const hit = uniq(map(kept, "y"));
  const choose = grow(frame, 12, 24);
  const cut = grow(frame, 26, 38);
  const light = grow(frame, 42, 54);
  const h = rows.length * CELL;
  const rowY = (r: string) => Y + h - indexOf(rows, r) * CELL - CELL / 2;
  const colX = (c: string) => X + indexOf(cols, c) * CELL + CELL / 2;

  const colFill = (c: string) =>
    match({ isShown: choose > 0.5, isInside: inC(c) })
      .with({ isShown: false }, () => HUE.teal)
      .with({ isInside: true }, () => HUE.gold)
      .otherwise(() => "rgba(246,240,228,0.3)");

  const lines = [
    { text: t.restrictTag, p: grow(frame, 30, 42), color: HUE.gold },
    { text: t.imageTag, p: grow(frame, 48, 60), color: HUE.teal },
    { text: t.rangeTag, p: grow(frame, 80, 92), color: HUE.ink },
    { text: t.rangeNote, p: grow(frame, 90, 100), color: "rgba(246,240,228,0.75)" },
  ];

  const clothTitle = isWhole ? t.wholeTitle : t.subsetTitle;
  const clothDots = map(dots, (d) => ({
    ...d,
    p: inC(d.x) ? 1 : 1 - cut * 0.6,
    tone: inC(d.x) || cut < 0.5 ? ("wax" as const) : ("ghost" as const),
  }));
  const keptGuides = map(kept, ({ x, y }) => {
    const guideKey = `ray-${x}`;
    const guideOpacity = light * 0.85;
    return <line key={guideKey} x1={colX(x)} y1={rowY(y)} {...IMAGE_SCENE_GUIDE} y2={rowY(y)} opacity={guideOpacity} />;
  });
  const resultLines = map(lines, ({ color, p, text }, i) => {
    const lineSize = i < 3 ? 21 : 16;
    const lineWeight = i < 3 ? "bold" : "normal";
    const resultLineKey = `tag-${i}`;
    const resultLineY = 88 + i * 52;
    return (
      <text key={resultLineKey} x={TAG_X} y={resultLineY} fill={color} fontSize={lineSize} fontWeight={lineWeight} opacity={p}>
        {text}
      </text>
    );
  });
  const rowFill = (r: string) => (light > 0.5 && includes(hit, r) ? HUE.gold : HUE.brown);
  return (
    <svg viewBox={FNG_VIEW} style={FULL_SIZE}>
      <ClothSvg x={X} y={Y} cell={CELL} cols={cols} rows={rows} title={clothTitle} dots={clothDots} colFill={colFill} rowFill={rowFill} />
      {keptGuides}
      {resultLines}
    </svg>
  );
}
