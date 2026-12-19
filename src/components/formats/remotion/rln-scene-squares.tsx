"use client";

import React from "react";
import { map, round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { signed, squareSlots, squares } from "@/components/formats/labs/rln-math";
import { CarvedSquare, HUE, PlankFloor, RLN_VIEW, Tag, fillLabel } from "./rln-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";
import { M, N, F, U, MINI, LADDER, ladderAt, Mini } from "./rln-scene-squares-parts";

const SQUARES_SCENE = {
  openSquare: { fill: HUE.open, stroke: HUE.open, strokeWidth: 2.5, strokeDasharray: "6 4" },
  arrowText: { y: 112 + MINI / 2, text: "→", color: HUE.gold, size: 22 },
  miniFloor: { y: 112 },
  pairText: { y: 214, size: 16 },
  gapText: { y: 238, color: HUE.teal, size: 15 },
  panelA: { ground: HUE.red, accent: HUE.yellow, opacity: 0.9 },
  panelB: { ground: HUE.yellow, accent: HUE.red, opacity: 0.85 },
  overlapBox: { fill: HUE.overlap, stroke: "#7A3A0A", strokeWidth: 2 },
  overlapText: { x: F.x + F.w / 2, y: F.y + F.w / 2 },
  firstCorner: { size: 15 },
  secondCorner: { size: 15 },
  floorText: { x: F.x + F.w / 2, y: F.y + F.w + 18, size: 16 },
  areasText: { x: 360, y: 46, size: 18, anchor: "start" },
  partsText: { x: 360, y: 76, color: HUE.overlap, size: 18, anchor: "start" },
  stopText: { x: 360, y: 284, color: HUE.gold, size: 17, anchor: "start" },
} as const;

/**
 * Babak 2: Tennenbaum in wood. Two carved panels of side 5 slide into opposite corners of a floor of side 7; the
 * overlap (side 3) and the two bare corners (side 2) differ by one unit, as 49 and 50 do. The overlap becomes the
 * next floor: (7, 5) → (3, 2) → (1, 1), and there the descent must stop.
 */
export function SquaresScene({ frame, t }: ActProps) {
  const s = squares(M, N);
  const slots = squareSlots(s);
  const slideA = interpolate(frame, [10, 28], [220, 0], CLAMP);
  const slideB = interpolate(frame, [22, 40], [220, 0], CLAMP);
  const lit = grow(frame, 42, 52);
  const bare = grow(frame, 50, 60);
  const nw = N * U;
  const qw = s.q * U;

  const openSquares = map(
    [
      [F.x, F.y],
      [F.x + F.w - qw, F.y + F.w - qw],
    ],
    ([x, y]) => {
      const openSquare = { x: x + 3, y: y + 3, width: qw - 6, height: qw - 6, fillOpacity: round(0.18 * bare, 2), opacity: round(bare, 2) };
      return <rect key={x} {...openSquare} {...SQUARES_SCENE.openSquare} />;
    },
  );
  const ladderSteps = map(LADDER, ({ m, n }, i) => {
    const x = 380 + i * 150;
    const on = grow(frame, ladderAt(i), ladderAt(i) + 6);
    const g = squares(m, n).gap;
    const arrowTextX = x - 33;
    const ladderArrow = i > 0 ? <Tag x={arrowTextX} {...SQUARES_SCENE.arrowText} /> : null;
    const ladderGroupOpacity = round(on, 2);
    const pairText = { x: x + MINI / 2, text: `(${m}, ${n})` };
    const gapText = { x: x + MINI / 2, text: fillLabel(t.ladderGap, { mm: m * m, nn2: 2 * n * n, gap: signed(g) }) };
    return (
      <g key={i} opacity={ladderGroupOpacity}>
        {ladderArrow}
        <Mini m={m} n={n} x={x} {...SQUARES_SCENE.miniFloor} />
        <Tag {...pairText} {...SQUARES_SCENE.pairText} />
        <Tag {...gapText} {...SQUARES_SCENE.gapText} />
      </g>
    );
  });
  const overlapBox = {
    x: F.x + qw,
    y: F.y + qw,
    width: s.p * U,
    height: s.p * U,
    fillOpacity: round(0.85 * lit, 2),
    strokeOpacity: round(lit, 2),
  };
  const overlapGroupOpacity = round(lit, 2);
  const cornerGroupOpacity = round(bare, 2);
  const firstCorner = { x: F.x + qw / 2, y: F.y + qw / 2 };
  const secondCorner = { x: F.x + F.w - qw / 2, y: F.y + F.w - qw / 2 };
  const areasGroupOpacity = round(grow(frame, 56, 62), 2);
  const partsGroupOpacity = round(grow(frame, 62, 68), 2);
  const stopGroupOpacity = round(grow(frame, 96, 102), 2);
  const stopTextText = t.stopLine ?? "";
  return (
    <svg viewBox={RLN_VIEW} style={FULL_SIZE}>
      <PlankFloor x={F.x} y={F.y} w={F.w} m={M} />
      <CarvedSquare x={F.x - slideA} y={F.y + F.w - nw + slideA} w={nw} {...SQUARES_SCENE.panelA} />
      <CarvedSquare x={F.x + F.w - nw + slideB} y={F.y - slideB} w={nw} {...SQUARES_SCENE.panelB} />
      <rect {...overlapBox} {...SQUARES_SCENE.overlapBox} />
      {openSquares}
      <g opacity={overlapGroupOpacity}>
        <Tag {...SQUARES_SCENE.overlapText} text={fillLabel(t.overlapTag, slots)} />
      </g>
      <g opacity={cornerGroupOpacity}>
        <Tag {...firstCorner} text={fillLabel(t.cornerTag, slots)} {...SQUARES_SCENE.firstCorner} />
        <Tag {...secondCorner} text={fillLabel(t.cornerTag, slots)} {...SQUARES_SCENE.secondCorner} />
      </g>
      <Tag {...SQUARES_SCENE.floorText} text={fillLabel(t.floorTag, slots)} />

      <g opacity={areasGroupOpacity}>
        <Tag {...SQUARES_SCENE.areasText} text={fillLabel(t.areasLine, slots)} />
      </g>
      <g opacity={partsGroupOpacity}>
        <Tag {...SQUARES_SCENE.partsText} text={fillLabel(t.partsLine, slots)} />
      </g>
      {ladderSteps}
      <g opacity={stopGroupOpacity}>
        <Tag {...SQUARES_SCENE.stopText} text={stopTextText} />
      </g>
    </svg>
  );
}
