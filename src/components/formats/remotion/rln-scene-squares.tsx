"use client";

import React from "react";
import { map, round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit";
import { descent, signed, squareSlots, squares } from "@/components/formats/labs/rln-math";
import { CarvedSquare, HUE, PlankFloor, RLN_VIEW, Tag, fillLabel } from "./rln-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** The running example: a floor of side 7 with panels of side 5, drawn W px wide. */
const M = 7;
const N = 5;
const F = { x: 60, y: 34, w: 245 };
const U = F.w / M;
const MINI = 84;
const LADDER = descent(M, N);
const ladderAt = (i: number) => 74 + i * 9;

/** A small Tennenbaum picture: floor m, panels n, the overlap in orange. */
function Mini({ m, n, x, y }: { readonly m: number; readonly n: number; readonly x: number; readonly y: number }) {
  const u = MINI / m;
  const s = squares(m, n);
  const overlapSquare = s.p > 0 ? <rect x={round(x + MINI - n * u, 2)} y={round(y + MINI - n * u, 2)} width={round(s.p * u, 2)} height={round(s.p * u, 2)} fill={HUE.overlap} stroke="#7A3A0A" strokeWidth={1.5} /> : null;
  return (
    <g>
      <PlankFloor x={x} y={y} w={MINI} m={m} />
      <rect x={x} y={round(y + MINI - n * u, 2)} width={round(n * u, 2)} height={round(n * u, 2)} fill={HUE.red} fillOpacity={0.6} />
      <rect x={round(x + MINI - n * u, 2)} y={y} width={round(n * u, 2)} height={round(n * u, 2)} fill={HUE.yellow} fillOpacity={0.6} />
      {overlapSquare}
    </g>
  );
}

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

  const openSquares = map([[F.x, F.y], [F.x + F.w - qw, F.y + F.w - qw]], ([x, y]) => (
    <rect key={x} x={x + 3} y={y + 3} width={qw - 6} height={qw - 6} fill={HUE.open} fillOpacity={round(0.18 * bare, 2)} stroke={HUE.open} strokeWidth={2.5} strokeDasharray="6 4" opacity={round(bare, 2)} />
  ));
  const ladderSteps = map(LADDER, ({ m, n }, i) => {
    const x = 380 + i * 150;
    const on = grow(frame, ladderAt(i), ladderAt(i) + 6);
    const g = squares(m, n).gap;
    const ladderArrow = i > 0 ? <Tag x={x - 33} y={112 + MINI / 2} text="→" color={HUE.gold} size={22} /> : null;
    return (
      <g key={i} opacity={round(on, 2)}>
        {ladderArrow}
        <Mini m={m} n={n} x={x} y={112} />
        <Tag x={x + MINI / 2} y={214} text={`(${m}, ${n})`} size={16} />
        <Tag x={x + MINI / 2} y={238} text={fillLabel(t.ladderGap, { mm: m * m, nn2: 2 * n * n, gap: signed(g) })} color={HUE.teal} size={15} />
      </g>
    );
  });
  return (
    <svg viewBox={RLN_VIEW} style={FULL_SIZE}>
      <PlankFloor x={F.x} y={F.y} w={F.w} m={M} />
      <CarvedSquare x={F.x - slideA} y={F.y + F.w - nw + slideA} w={nw} ground={HUE.red} accent={HUE.yellow} opacity={0.9} />
      <CarvedSquare x={F.x + F.w - nw + slideB} y={F.y - slideB} w={nw} ground={HUE.yellow} accent={HUE.red} opacity={0.85} />
      <rect x={F.x + qw} y={F.y + qw} width={s.p * U} height={s.p * U} fill={HUE.overlap} fillOpacity={round(0.85 * lit, 2)} stroke="#7A3A0A" strokeWidth={2} strokeOpacity={round(lit, 2)} />
      {openSquares}
      <g opacity={round(lit, 2)}><Tag x={F.x + F.w / 2} y={F.y + F.w / 2} text={fillLabel(t.overlapTag, slots)} /></g>
      <g opacity={round(bare, 2)}>
        <Tag x={F.x + qw / 2} y={F.y + qw / 2} text={fillLabel(t.cornerTag, slots)} size={15} />
        <Tag x={F.x + F.w - qw / 2} y={F.y + F.w - qw / 2} text={fillLabel(t.cornerTag, slots)} size={15} />
      </g>
      <Tag x={F.x + F.w / 2} y={F.y + F.w + 18} text={fillLabel(t.floorTag, slots)} size={16} />

      <g opacity={round(grow(frame, 56, 62), 2)}><Tag x={360} y={46} text={fillLabel(t.areasLine, slots)} size={18} anchor="start" /></g>
      <g opacity={round(grow(frame, 62, 68), 2)}><Tag x={360} y={76} text={fillLabel(t.partsLine, slots)} color={HUE.overlap} size={18} anchor="start" /></g>
      {ladderSteps}
      <g opacity={round(grow(frame, 96, 102), 2)}><Tag x={360} y={284} text={t.stopLine ?? ""} color={HUE.gold} size={17} anchor="start" /></g>
    </svg>
  );
}
