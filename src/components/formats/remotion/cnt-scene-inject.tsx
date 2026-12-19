"use client";

import React from "react";
import { includes, map, range, reject, round, sortBy, sum, times } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { allLists, hasHouse } from "../labs/cnt-trap-math";
import { CNT_VIEW, HUE, HouseSvg, ScrollSvg, exampleOf, plainGroup } from "./cnt-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const HOUSE = { x: 70, step: 82, y: 228 };
const SHELF = { x: 440, step: 105, y: 62, row: 56, w: 92 };
const ARROW_AT = 34;
const ARROW_FRAMES = 10;

/** Number of houses on a list (for laying the lists out smallest first). */
const sizeOf = (mask: number, n: number) => sum(times(n, (y) => (hasHouse(mask, y) ? 1 : 0)));

/**
 * Babak 1: the kampung A and, beside it, every possible guest list, ℘(A): 2ⁿ of them. Each house that invites
 * only itself gets the list {x}; no two houses share a list, so x ↦ {x} is an injection and A ⪯ ℘(A).
 */
export function InjectScene({ frame, t }: ActProps) {
  const { shorts } = exampleOf(t);
  const n = shorts.length;
  const singles = times(n, (x) => 1 << x);
  const others = sortBy(reject(allLists(n), (b) => includes(singles, b)), (b) => sizeOf(b, n));
  const lists = [...singles, ...others];
  /** The singletons {x} stand in the first column, every other list fills the three columns beside them. */
  const spot = (b: number) => {
    const i = others.indexOf(b);
    return i < 0
      ? { x: SHELF.x, y: SHELF.y + singles.indexOf(b) * SHELF.row }
      : { x: SHELF.x + (1 + (i % 3)) * SHELF.step, y: SHELF.y + Math.floor(i / 3) * SHELF.row };
  };
  const groupOf = (b: number) => map(range(n), (y) => hasHouse(b, y));

  const listScrolls = map(lists, (b, i) => {
    const p = spot(b);
    const x = singles.indexOf(b);
    const isHit = x >= 0 && frame >= ARROW_AT + x * ARROW_FRAMES + ARROW_FRAMES;
    const scrollTone = isHit ? "gold" : "plain";
    return <ScrollSvg key={b} x={p.x} y={p.y} w={SHELF.w} text={plainGroup(shorts, groupOf(b))} tone={scrollTone} opacity={grow(frame, 10 + i, 16 + i)} />;
  });
  const invitations = map(range(n), (x) => {
    const hx = HOUSE.x + x * HOUSE.step;
    const p = spot(1 << x);
    const at = ARROW_AT + x * ARROW_FRAMES;
    const d = `M${hx} ${HOUSE.y - 52} Q${round((hx + p.x) / 2, 2)} ${p.y - 40} ${p.x - SHELF.w / 2 - 6} ${p.y}`;
    return (
      <g key={x}>
        <HouseSvg x={hx} y={HOUSE.y} mark={shorts[x]} isLit={frame >= at} glow={grow(frame, at, at + 6) * (1 - grow(frame, at + 8, at + 14))} />
        <path d={d} pathLength={1} stroke={HUE.gold} strokeWidth="2.5" fill="none" strokeDasharray="1" strokeDashoffset={round(1 - grow(frame, at, at + ARROW_FRAMES), 3)} />
      </g>
    );
  });
  return (
    <svg viewBox={CNT_VIEW} style={FULL_SIZE}>
      <text x={HOUSE.x + ((n - 1) * HOUSE.step) / 2} y={118} textAnchor="middle" fill={HUE.gold} fontSize="16" fontWeight="bold" opacity={grow(frame, 0, 8)}>{t.housesTitle}</text>
      <text x={SHELF.x + 1.5 * SHELF.step} y={26} textAnchor="middle" fill={HUE.gold} fontSize="16" fontWeight="bold" opacity={grow(frame, 10, 18)}>{t.powerTitle}</text>
      {listScrolls}
      {invitations}
      <text x={HOUSE.x + ((n - 1) * HOUSE.step) / 2} y={286} textAnchor="middle" fill={HUE.ink} fontSize="16" opacity={grow(frame, 78, 86)}>
        {fill(t.countLine ?? "", { n, lists: 2 ** n })}
      </text>
      <text x={SHELF.x + 1.5 * SHELF.step} y={300} textAnchor="middle" fill={HUE.teal} fontSize="17" fontWeight="bold" opacity={grow(frame, 88, 96)}>{t.injectLine}</text>
    </svg>
  );
}
