"use client";

import React from "react";
import { map, range } from "lodash-es";
import { interpolate, spring, useVideoConfig } from "remotion";
import { SvgMathText } from "./StageHeader";
import { ActCaption, DRAWN_ACT_VIEW, type SceneActProps } from "./drawn-act-kit";
import { FULL_SIZE, STAGE_INK } from "./stage-kit";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CENTERED = { textAnchor: "middle" } as const;

const SIEVE = {
  funnel: { points: "150,120 710,120 560,185 300,185", fill: "rgba(235,193,99,0.12)", stroke: STAGE_INK.gold, strokeWidth: "2.5" },
  title: { ...CENTERED, x: "430", y: "102", fill: STAGE_INK.gold, fontSize: "18", fontWeight: "bold" },
  ring: { r: "48", fill: "rgba(73,182,198,0.14)", stroke: STAGE_INK.teal, strokeWidth: "3", strokeDasharray: "6 4" },
  sum: { x: "72", y: "6", fill: "#5EEAD4", fontSize: "16", fontFamily: "monospace" },
  caption: { y: "344", fontSize: "21" },
} as const;

const NUMBER = {
  disc: { r: "21", strokeWidth: "2.5" },
  digit: { ...CENTERED, dy: "7", fill: "#FFF", fontSize: "18", fontWeight: "bold" },
} as const;
const PASSING_LOOK = { opacity: 1, disc: { fill: STAGE_INK.teal, stroke: STAGE_INK.cream } } as const;
const STOPPED_LOOK = { opacity: 0.4, disc: { fill: "#334155", stroke: "none" } } as const;
const CANDIDATES = range(1, 10);
const PERFECT_NUMBER = 6;
const NUMBER_ROW = { x: 185, gap: 61, y: 54 } as const;

/** The numbers 1 … 9 drop on the sieve; only the perfect number 6 falls through. */
function SievedNumbers({ drop }: { readonly drop: number }) {
  const stoppedDrop = Math.min(drop * 88, 56);
  const passingDrop = drop * 206;
  const numbers = map(CANDIDATES, (n, i) => {
    const isPerfect = n === PERFECT_NUMBER;
    const look = isPerfect ? PASSING_LOOK : STOPPED_LOOK;
    const x = NUMBER_ROW.x + i * NUMBER_ROW.gap;
    const y = NUMBER_ROW.y + (isPerfect ? passingDrop : stoppedDrop);
    const place = `translate(${x}, ${y})`;
    return (
      <g key={n} transform={place} opacity={look.opacity}>
        <circle {...NUMBER.disc} {...look.disc} />
        <text {...NUMBER.digit}>{n}</text>
      </g>
    );
  });
  return <>{numbers}</>;
}

/** Act 2: the rule "perfect and below 10" sieves the numbers and leaves exactly {6}. */
export function SieveAct({ frame, active, t }: SceneActProps) {
  const { fps } = useVideoConfig();
  const drop = interpolate(frame, [10, 70], [0, 1], CLAMP);
  const ringPulse = spring({ frame: Math.max(0, frame - 65), fps, config: { damping: 12 } });
  const ringPlace = `translate(490, 260) scale(${0.7 + ringPulse * 0.3})`;
  const title = active.heading ?? "";
  return (
    <svg viewBox={DRAWN_ACT_VIEW} style={FULL_SIZE}>
      <polygon {...SIEVE.funnel} />
      <text {...SIEVE.title}>
        <SvgMathText text={title} />
      </text>
      <SievedNumbers drop={drop} />
      <g transform={ringPlace}>
        <circle {...SIEVE.ring} />
        <text {...SIEVE.sum}>{t.perfectSum}</text>
      </g>
      <ActCaption {...SIEVE.caption} text={active.caption} />
    </svg>
  );
}

const HALO = { cx: "430", cy: "170", fill: "rgba(235,193,99,0.08)" } as const;
const HALO_RADIUS = 110;
const EMPTY_RING = { r: "86", strokeWidth: "3", strokeDasharray: "8 6" } as const;
const EMPTY_SETS = {
  ringA: { ...EMPTY_RING, fill: "rgba(235,193,99,0.14)", stroke: STAGE_INK.gold },
  nameA: { ...CENTERED, dy: "-102", fill: STAGE_INK.gold, fontSize: "20" },
  ringB: { ...EMPTY_RING, fill: "rgba(73,182,198,0.14)", stroke: STAGE_INK.teal },
  nameB: { ...CENTERED, dy: "118", fill: STAGE_INK.teal, fontSize: "20" },
  sign: { ...CENTERED, x: "430", y: "186", fill: STAGE_INK.cream, fontSize: "54", fontWeight: "bold" },
  caption: { y: "340", fontSize: "20" },
} as const;

/** Act 3: two empty sets drift together; nothing tells them apart, so there is only one. */
export function EmptySetsAct({ frame, active, t }: SceneActProps) {
  const distance = interpolate(frame, [18, 76], [175, 0], CLAMP);
  const haloRadius = HALO_RADIUS * interpolate(frame, [72, 100], [0.6, 1.15], CLAMP);
  const placeA = `translate(${430 - distance}, 170)`;
  const placeB = `translate(${430 + distance}, 170)`;
  return (
    <svg viewBox={DRAWN_ACT_VIEW} style={FULL_SIZE}>
      <circle {...HALO} r={haloRadius} />
      <g transform={placeA}>
        <circle {...EMPTY_SETS.ringA} />
        <text {...EMPTY_SETS.nameA}>{t.emptyA}</text>
      </g>
      <g transform={placeB}>
        <circle {...EMPTY_SETS.ringB} />
        <text {...EMPTY_SETS.nameB}>{t.emptyB}</text>
      </g>
      <text {...EMPTY_SETS.sign}>∅</text>
      <ActCaption {...EMPTY_SETS.caption} text={active.caption} />
    </svg>
  );
}
