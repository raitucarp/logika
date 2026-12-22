"use client";

import React from "react";
import { includes, map, range, reject, round, sortBy, sum, times, indexOf } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { allLists, hasHouse } from "../labs/count-trap-math";
import { ScrollSvg } from "./count-scene-kit";
import { COUNT_VIEW, HUE, HouseSvg, exampleOf, plainGroup } from "./count-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const HOUSE = { x: 70, step: 82, y: 228 };
const SHELF = { x: 440, step: 105, y: 62, row: 56, width: 92 };
const ARROW_AT = 34;
const ARROW_FRAMES = 10;

/** Number of houses on a list (for laying the lists out smallest first). */
const sizeOf = (mask: number, houseCount: number) => {
  const countListedHouse = (y: number) => (hasHouse(mask, y) ? 1 : 0);
  return sum(times(houseCount, countListedHouse));
};

const INJECT_SCENE = {
  invitation: { pathLength: 1, stroke: HUE.gold, strokeWidth: "2.5", fill: "none", strokeDasharray: "1" },
  housesText: { y: 118, textAnchor: "middle", fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  powerText: {
    x: SHELF.x + 1.5 * SHELF.step,
    y: 26,
    textAnchor: "middle",
    fill: HUE.gold,
    fontSize: "16",
    fontWeight: "bold",
  },
  countText: { y: 286, textAnchor: "middle", fill: HUE.ink, fontSize: "16" },
  injectText: {
    x: SHELF.x + 1.5 * SHELF.step,
    y: 300,
    textAnchor: "middle",
    fill: HUE.teal,
    fontSize: "17",
    fontWeight: "bold",
  },
} as const;

const createSingle = (x: number) => 1 << x;

/**
 * Babak 1: the kampung A and, beside it, every possible guest list, ℘(A): 2ⁿ of them. Each house that invites
 * only itself gets the list {x}; no two houses share a list, so x ↦ {x} is an injection and A ⪯ ℘(A).
 */
export function InjectScene({ frame, labels }: ActionProps) {
  const { shorts } = exampleOf(labels);
  const length = shorts.length;
  const singles = times(length, createSingle);
  const isInSingles = (listMask: number) => includes(singles, listMask);
  const readListMaskSize = (listMask: number) => sizeOf(listMask, length);
  const others = sortBy(reject(allLists(length), isInSingles), readListMaskSize);
  const lists = [...singles, ...others];
  /** The singletons {x} stand in the first column, every other list fills the three columns beside them. */
  const spot = (listMask: number) => {
    const index = indexOf(others, listMask);
    return index < 0
      ? { x: SHELF.x, y: SHELF.y + indexOf(singles, listMask) * SHELF.row }
      : { x: SHELF.x + (1 + (index % 3)) * SHELF.step, y: SHELF.y + Math.floor(index / 3) * SHELF.row };
  };
  const groupOf = (listMask: number) => {
    const isHouseListed = (y: number) => hasHouse(listMask, y);
    return map(range(length), isHouseListed);
  };
  const renderList = (list: number, index: number) => {
    const scrollSpot = spot(list);
    const x = indexOf(singles, list);
    const isHit = x >= 0 && frame >= ARROW_AT + x * ARROW_FRAMES + ARROW_FRAMES;
    const scrollTone = isHit ? "gold" : "plain";
    const scrollOpacity = grow(frame, 10 + index, 16 + index);
    return (
      <ScrollSvg
        key={list}
        x={scrollSpot.x}
        y={scrollSpot.y}
        width={SHELF.width}
        text={plainGroup(shorts, groupOf(list))}
        tone={scrollTone}
        opacity={scrollOpacity}
      />
    );
  };

  const listScrolls = map(lists, renderList);
  const renderInvitation = (x: number) => {
    const houseX = HOUSE.x + x * HOUSE.step;
    const scrollSpot = spot(1 << x);
    const at = ARROW_AT + x * ARROW_FRAMES;
    const invitationPath = `M${houseX} ${HOUSE.y - 52} Q${round((houseX + scrollSpot.x) / 2, 2)} ${scrollSpot.y - 40} ${scrollSpot.x - SHELF.width / 2 - 6} ${scrollSpot.y}`;
    const houseGlow = grow(frame, at, at + 6) * (1 - grow(frame, at + 8, at + 14));
    const invitationStrokeDashoffset = round(1 - grow(frame, at, at + ARROW_FRAMES), 3);
    return (
      <Drawing.Group key={x}>
        <HouseSvg x={houseX} y={HOUSE.y} mark={shorts[x]} isLit={frame >= at} glow={houseGlow} />
        <Drawing.Path d={invitationPath} {...INJECT_SCENE.invitation} strokeDashoffset={invitationStrokeDashoffset} />
      </Drawing.Group>
    );
  };
  const invitations = map(range(length), renderInvitation);
  const housesText = { x: HOUSE.x + ((length - 1) * HOUSE.step) / 2, opacity: grow(frame, 0, 8) };
  const powerTextOpacity = grow(frame, 10, 18);
  const countText = { x: HOUSE.x + ((length - 1) * HOUSE.step) / 2, opacity: grow(frame, 78, 86) };
  const injectTextOpacity = grow(frame, 88, 96);
  return (
    <Drawing.Canvas viewBox={COUNT_VIEW} style={FULL_SIZE}>
      <Drawing.Text {...housesText} {...INJECT_SCENE.housesText}>
        {labels.housesTitle}
      </Drawing.Text>
      <Drawing.Text {...INJECT_SCENE.powerText} opacity={powerTextOpacity}>
        {labels.powerTitle}
      </Drawing.Text>
      {listScrolls}
      {invitations}
      <Drawing.Text {...countText} {...INJECT_SCENE.countText}>
        {fill(labels.countLine ?? "", { n: length, lists: 2 ** length })}
      </Drawing.Text>
      <Drawing.Text {...INJECT_SCENE.injectText} opacity={injectTextOpacity}>
        {labels.injectLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
