"use client";

import React from "react";
import { filter, indexOf, map, size, some, split } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./fng-scene-kit";
import { WallSvg } from "./ptl-scene-wall";
import { HUE, PTL_VIEW, exampleOf, list } from "./ptl-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CELL = 30;
const Y = 62;
const X = [95, 385, 675];
const SWEEP_FROM = 12;
const SWEEP_STEP = 11;
const SERIAL_AT = 72;

const pairOf = (raw: string) => {
  const [x, y] = split(raw, ">");
  return { x: x ?? "", y: y ?? "" };
};

const RELATION_SCENE_VERDICT = { y: 300 } as const;

/** Babak 3: three walls read column by column. At most one dot: a partial function. Two dots: none. No empty column: total. */
export function RelationScene({ frame, t }: ActProps) {
  const { signals, replies, book, colorOf } = exampleOf(t);
  const clash = pairOf(t.clashEntry ?? "m>t");
  const extra = map(list(t.serialEntries, "k>t,j>t"), pairOf);
  const serialP = grow(frame, SERIAL_AT, SERIAL_AT + 8);
  const isExtra = (k: number, x: string) => k === 2 && some(extra, { x });
  const walls = [
    { title: t.partialTitle, entries: book, stamp: t.partialStamp, color: HUE.gold, at: 84 },
    { title: t.clashTitle, entries: [...book, clash], stamp: t.clashStamp, color: HUE.warn, at: 88 },
    { title: t.serialTitle, entries: serialP > 0 ? [...book, ...extra] : book, stamp: t.serialStamp, color: HUE.teal, at: 92 },
  ];
  const sweep = Math.floor((frame - SWEEP_FROM) / SWEEP_STEP);
  const scanned = (x: string) => frame > SWEEP_FROM + indexOf(signals, x) * SWEEP_STEP + SWEEP_STEP / 2;

  const wallPanels = map(walls, ({ entries, title, stamp, color, at }, k) => {
    const countOf = (x: string) => size(filter(entries, { x }));
    const markOf = (x: string) =>
      match({ isSeen: scanned(x), n: countOf(x) })
        .with({ isSeen: false }, () => null)
        .with({ n: 0 }, () => ({ text: t.undefinedMark ?? "↑", color: HUE.warn }))
        .with({ n: 1 }, () => ({ text: t.definedMark ?? "↓", color: HUE.gold }))
        .otherwise(() => ({ text: t.clashMark ?? "×", color: HUE.warn }));
    const sweepColumn = sweep >= 0 && sweep < signals.length ? sweep : -1;
    const wallEntries = map(entries, (e) => ({
      ...e,
      p: isExtra(k, e.x) ? serialP : 1,
      tone: match({ isAdded: isExtra(k, e.x), isClashing: countOf(e.x) > 1 && scanned(e.x) })
        .with({ isAdded: true }, () => "gold" as const)
        .with({ isClashing: true }, () => "warn" as const)
        .otherwise(() => undefined),
    }));
    const verdict = { x: X[k] + (signals.length * CELL) / 2, p: grow(frame, at, at + 8) };
    return (
      <g key={title ?? k}>
        <WallSvg
          x={X[k]}
          y={Y}
          cell={CELL}
          signals={signals}
          replies={replies}
          colorOf={colorOf}
          title={title}
          sweep={sweepColumn}
          entries={wallEntries}
          colMark={markOf}
        />
        <Stamp {...verdict} {...RELATION_SCENE_VERDICT} text={stamp} color={color} />
      </g>
    );
  });
  return (
    <svg viewBox={PTL_VIEW} style={FULL_SIZE}>
      {wallPanels}
    </svg>
  );
}
