"use client";

import React from "react";
import { filter, includes, indexOf, map, uniq } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { ClothSvg, FNG_VIEW, HUE, exampleOf, list, type FngSceneProps } from "./fng-scene-kit";

const X = 120;
const Y = 40;
const CELL = 50;
const TAG_X = 420;

/** Babak 3: choose C, keep only its dots (f↾C), light the rows they reach (f[C]); then C grows into A and f[A] is the range. */
export function ImageScene({ frame, t }: FngSceneProps) {
  const { cols, rows, dots } = exampleOf(t);
  const subset = list(t.subset, "b,h");
  const whole = frame > 74;
  const inC = (c: string) => whole || includes(subset, c);
  const kept = filter(dots, (d) => inC(d.x));
  const hit = uniq(map(kept, "y"));
  const choose = grow(frame, 12, 24);
  const cut = grow(frame, 26, 38);
  const light = grow(frame, 42, 54);
  const h = rows.length * CELL;
  const rowY = (r: string) => Y + h - indexOf(rows, r) * CELL - CELL / 2;
  const colX = (c: string) => X + indexOf(cols, c) * CELL + CELL / 2;

  const colFill = (c: string) =>
    match({ shown: choose > 0.5, inside: inC(c) })
      .with({ shown: false }, () => HUE.teal)
      .with({ inside: true }, () => HUE.gold)
      .otherwise(() => "rgba(246,240,228,0.3)");

  const lines = [
    { text: t.restrictTag, p: grow(frame, 30, 42), color: HUE.gold },
    { text: t.imageTag, p: grow(frame, 48, 60), color: HUE.teal },
    { text: t.rangeTag, p: grow(frame, 80, 92), color: HUE.ink },
    { text: t.rangeNote, p: grow(frame, 90, 100), color: "rgba(246,240,228,0.75)" },
  ];

  return (
    <svg viewBox={FNG_VIEW} style={{ width: "100%", height: "100%" }}>
      <ClothSvg
        x={X}
        y={Y}
        cell={CELL}
        cols={cols}
        rows={rows}
        title={whole ? t.wholeTitle : t.subsetTitle}
        dots={map(dots, (d) => ({ ...d, p: inC(d.x) ? 1 : 1 - cut * 0.6, tone: inC(d.x) || cut < 0.5 ? ("wax" as const) : ("ghost" as const) }))}
        colFill={colFill}
        rowFill={(r) => (light > 0.5 && includes(hit, r) ? HUE.gold : HUE.brown)}
      />
      {map(
        kept,
        (d) => (
          <line
            key={`ray-${d.x}`}
            x1={colX(d.x)}
            y1={rowY(d.y)}
            x2={X - 14}
            y2={rowY(d.y)}
            stroke={HUE.gold}
            strokeWidth="2.5"
            strokeDasharray="6 4"
            opacity={light * 0.85}
          />
        )
      )}
      {map(lines, (l, i) => (
        <text key={`tag-${i}`} x={TAG_X} y={88 + i * 52} fill={l.color} fontSize={i < 3 ? 21 : 16} fontWeight={i < 3 ? "bold" : "normal"} opacity={l.p}>
          {l.text}
        </text>
      ))}
    </svg>
  );
}
