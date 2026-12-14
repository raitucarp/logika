"use client";

import React from "react";
import { filter, indexOf, map, size, some, split } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { Stamp } from "./fng-scene-kit";
import { HUE, PTL_VIEW, WallSvg, exampleOf, list, type PtlSceneProps } from "./ptl-scene-kit";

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

/** Babak 3: three walls read column by column. At most one dot: a partial function. Two dots: none. No empty column: total. */
export function RelationScene({ frame, t }: PtlSceneProps) {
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

  return (
    <svg viewBox={PTL_VIEW} style={{ width: "100%", height: "100%" }}>
      {map(walls, (w, k) => {
        const countOf = (x: string) => size(filter(w.entries, { x }));
        const markOf = (x: string) =>
          match({ seen: scanned(x), n: countOf(x) })
            .with({ seen: false }, () => null)
            .with({ n: 0 }, () => ({ text: t.undefinedMark ?? "↑", color: HUE.warn }))
            .with({ n: 1 }, () => ({ text: t.definedMark ?? "↓", color: HUE.gold }))
            .otherwise(() => ({ text: t.clashMark ?? "×", color: HUE.warn }));
        return (
          <g key={w.title ?? k}>
            <WallSvg
              x={X[k]}
              y={Y}
              cell={CELL}
              signals={signals}
              replies={replies}
              colorOf={colorOf}
              title={w.title}
              sweep={sweep >= 0 && sweep < signals.length ? sweep : -1}
              entries={map(w.entries, (e) => ({
                ...e,
                p: isExtra(k, e.x) ? serialP : 1,
                tone: match({ added: isExtra(k, e.x), clash: countOf(e.x) > 1 && scanned(e.x) })
                  .with({ added: true }, () => "gold" as const)
                  .with({ clash: true }, () => "warn" as const)
                  .otherwise(() => undefined),
              }))}
              colMark={markOf}
            />
            <Stamp x={X[k] + (signals.length * CELL) / 2} y={300} text={w.stamp} color={w.color} p={grow(frame, w.at, w.at + 8)} />
          </g>
        );
      })}
    </svg>
  );
}
