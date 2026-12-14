"use client";

import React from "react";
import { countBy, filter, indexOf, map, split } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { ClothSvg, FNG_VIEW, HUE, Stamp, exampleOf, type FngSceneProps } from "./fng-scene-kit";

const CELL = 40;
const Y = 56;
const X = [90, 385, 680];
const SWEEP_FROM = 18;
const SWEEP_STEP = 14;

const countHue = (n: number) =>
  match(n)
    .with(0, () => HUE.warn)
    .with(1, () => HUE.teal)
    .otherwise(() => HUE.gold);

/** Babak 2: a lamp sweeps behind three cloths; the column with two dots and the empty column fail the test. */
export function LightScene({ frame, t }: FngSceneProps) {
  const { cols, rows, dots } = exampleOf(t);
  const [dx, dy] = split(t.doubleDot ?? "k>s", ">");
  const emptyCol = t.emptyColumn ?? cols[cols.length - 1];
  const cloths = [
    { title: t.okTitle, dots, stamp: t.okStamp, ok: true },
    { title: t.doubleTitle, dots: [...dots, { x: dx, y: dy }], stamp: t.doubleStamp, ok: false },
    { title: t.emptyTitle, dots: filter(dots, (d) => d.x !== emptyCol), stamp: t.emptyStamp, ok: false },
  ];
  const scanned = (c: string) => frame > SWEEP_FROM + indexOf(cols, c) * SWEEP_STEP + SWEEP_STEP / 2;
  const beamCol = Math.min(cols.length - 1, Math.max(0, Math.floor((frame - SWEEP_FROM) / SWEEP_STEP)));
  const beamOn = grow(frame, SWEEP_FROM - 6, SWEEP_FROM) * (1 - grow(frame, SWEEP_FROM + cols.length * SWEEP_STEP, SWEEP_FROM + cols.length * SWEEP_STEP + 8));

  return (
    <svg viewBox={FNG_VIEW} style={{ width: "100%", height: "100%" }}>
      {map(cloths, (cl, k) => {
        const counts = countBy(cl.dots, "x");
        const bad = (c: string) => (counts[c] ?? 0) !== 1;
        return (
          <g key={cl.title ?? k}>
            <ClothSvg
              x={X[k]}
              y={Y}
              cell={CELL}
              cols={cols}
              rows={rows}
              title={cl.title}
              dots={map(cl.dots, (d) => ({ ...d, p: 1, tone: scanned(d.x) && bad(d.x) ? ("warn" as const) : ("wax" as const) }))}
              colFill={(c) => (scanned(c) ? countHue(counts[c] ?? 0) : "rgba(246,240,228,0.35)")}
            />
            <rect x={X[k] + beamCol * CELL} y={Y - 4} width={CELL} height={rows.length * CELL + 8} fill="#FFE2A8" opacity={0.35 * beamOn} />
            <Stamp x={X[k] + (cols.length * CELL) / 2} y={262} text={cl.stamp} color={cl.ok ? HUE.teal : HUE.warn} p={grow(frame, 82 + k * 5, 92 + k * 5)} />
          </g>
        );
      })}
    </svg>
  );
}
