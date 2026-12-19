"use client";

import React from "react";
import { includes, map, range, reject, round, sortBy, sum, times } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { allLists, hasHouse } from "../labs/cnt-trap-math";
import { ScrollSvg } from "./cnt-scene-kit";
import { CNT_VIEW, HUE, HouseSvg, exampleOf, plainGroup } from "./cnt-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const HOUSE = { x: 70, step: 82, y: 228 };
const SHELF = { x: 440, step: 105, y: 62, row: 56, w: 92 };
const ARROW_AT = 34;
const ARROW_FRAMES = 10;

/** Number of houses on a list (for laying the lists out smallest first). */
const sizeOf = (mask: number, n: number) => sum(times(n, (y) => (hasHouse(mask, y) ? 1 : 0)));

const INJECT_SCENE = {
  invitation: { pathLength: 1, stroke: HUE.gold, strokeWidth: "2.5", fill: "none", strokeDasharray: "1" },
  housesText: { y: 118, textAnchor: "middle", fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  powerText: { x: SHELF.x + 1.5 * SHELF.step, y: 26, textAnchor: "middle", fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  countText: { y: 286, textAnchor: "middle", fill: HUE.ink, fontSize: "16" },
  injectText: { x: SHELF.x + 1.5 * SHELF.step, y: 300, textAnchor: "middle", fill: HUE.teal, fontSize: "17", fontWeight: "bold" },
} as const;

/**
 * Babak 1: the kampung A and, beside it, every possible guest list, ℘(A): 2ⁿ of them. Each house that invites
 * only itself gets the list {x}; no two houses share a list, so x ↦ {x} is an injection and A ⪯ ℘(A).
 */
export function InjectScene({ frame, t }: ActProps) {
  const { shorts } = exampleOf(t);
  const n = shorts.length;
  const singles = times(n, (x) => 1 << x);
  const others = sortBy(
    reject(allLists(n), (b) => includes(singles, b)),
    (b) => sizeOf(b, n),
  );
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
    const scrollOpacity = grow(frame, 10 + i, 16 + i);
    return (
      <ScrollSvg key={b} x={p.x} y={p.y} w={SHELF.w} text={plainGroup(shorts, groupOf(b))} tone={scrollTone} opacity={scrollOpacity} />
    );
  });
  const invitations = map(range(n), (x) => {
    const hx = HOUSE.x + x * HOUSE.step;
    const p = spot(1 << x);
    const at = ARROW_AT + x * ARROW_FRAMES;
    const d = `M${hx} ${HOUSE.y - 52} Q${round((hx + p.x) / 2, 2)} ${p.y - 40} ${p.x - SHELF.w / 2 - 6} ${p.y}`;
    const houseGlow = grow(frame, at, at + 6) * (1 - grow(frame, at + 8, at + 14));
    const invitationStrokeDashoffset = round(1 - grow(frame, at, at + ARROW_FRAMES), 3);
    return (
      <g key={x}>
        <HouseSvg x={hx} y={HOUSE.y} mark={shorts[x]} isLit={frame >= at} glow={houseGlow} />
        <path d={d} {...INJECT_SCENE.invitation} strokeDashoffset={invitationStrokeDashoffset} />
      </g>
    );
  });
  const housesText = { x: HOUSE.x + ((n - 1) * HOUSE.step) / 2, opacity: grow(frame, 0, 8) };
  const powerTextOpacity = grow(frame, 10, 18);
  const countText = { x: HOUSE.x + ((n - 1) * HOUSE.step) / 2, opacity: grow(frame, 78, 86) };
  const injectTextOpacity = grow(frame, 88, 96);
  return (
    <svg viewBox={CNT_VIEW} style={FULL_SIZE}>
      <text {...housesText} {...INJECT_SCENE.housesText}>
        {t.housesTitle}
      </text>
      <text {...INJECT_SCENE.powerText} opacity={powerTextOpacity}>
        {t.powerTitle}
      </text>
      {listScrolls}
      {invitations}
      <text {...countText} {...INJECT_SCENE.countText}>
        {fill(t.countLine ?? "", { n, lists: 2 ** n })}
      </text>
      <text {...INJECT_SCENE.injectText} opacity={injectTextOpacity}>
        {t.injectLine}
      </text>
    </svg>
  );
}
