"use client";

import React from "react";
import { flatMap, fromPairs, map, range, some, zip } from "lodash-es";
import { match } from "ts-pattern";
import type { Pan } from "./zig-math";
import { zig } from "./ZigzagLabs.styles";

interface ZigBenchFieldProps {
  readonly walk: Pan[];
  readonly size: number;
  readonly pick: Pan;
  readonly rowAxis: string;
  readonly columnAxis: string;
  readonly onPick: (pan: Pan) => void;
}

const CELL = 48;
const HEAD = 44;
const TAIL = 26;
const key = ({ n, m }: Pan) => `${n},${m}`;
const cx = (m: number) => HEAD + m * CELL + CELL / 2;
const cy = (n: number) => HEAD + n * CELL + CELL / 2;

type PanTone = "last" | "salt" | "brine";

const fillOf = (tone: PanTone) =>
  match(tone)
    .with("last", () => "#fff7dc")
    .with("salt", () => "#f7f4ec")
    .with("brine", () => "#9fc3c9")
    .exhaustive();

/** The visible corner of the endless field: brine pans turn to white salt as they get a tally number; the rake's trail joins them. */
export function ZigBenchField({ walk, size, pick, rowAxis, columnAxis, onPick }: ZigBenchFieldProps) {
  const inView = ({ n, m }: Pan) => n < size && m < size;
  const numbers: Record<string, number> = fromPairs(map(walk, (p, k) => [key(p), k]));
  const last = walk.length > 0 ? key(walk[walk.length - 1]) : "";
  const legs = flatMap(zip(walk, walk.slice(1)), ([a, b]): [Pan, Pan][] => (a && b && inView(a) && inView(b) ? [[a, b]] : []));
  const width = HEAD + size * CELL + TAIL;
  const pans = flatMap(range(size), (n) => map(range(size), (m) => ({ n, m })));
  const runsRight = (n: number) => some(walk, (p) => p.n === n && p.m >= size);
  const runsDown = (m: number) => some(walk, (p) => p.m === m && p.n >= size);

  const fieldHeads = map(range(size), (i) => (
    <g key={`h${i}`} fontSize="18" fontWeight="bold" textAnchor="middle" fill="#5b4632" className="dark:fill-[#d8c3a5]">
      <text x={cx(i)} y={HEAD - 9}>{i}</text>
      <text x={HEAD - 20} y={cy(i) + 6}>{i}</text>
    </g>
  ));
  const panBoxes = map(pans, (p) => {
    const k = numbers[key(p)];
    const isNumbered = k !== undefined;
    const tone = match({ isLast: key(p) === last, isNumbered })
      .returnType<PanTone>()
      .with({ isLast: true }, () => "last")
      .with({ isNumbered: true }, () => "salt")
      .otherwise(() => "brine");
    const isPicked = p.n === pick.n && p.m === pick.m;
    const pickThisPan = () => onPick(p);
    const panStroke = match({ isPicked, tone })
      .with({ isPicked: true }, () => "#1f8f8a")
      .with({ tone: "last" }, () => "#e6a817")
      .otherwise(() => "#6d5640");
    const panStrokeWidth = isPicked || tone === "last" ? 3.5 : 1;
    const panNumber = isNumbered ? <text x={cx(p.m)} y={cy(p.n) + 6} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#3b2f24">{k}</text> : null;
    return (
      <g key={key(p)} onClick={pickThisPan} className="cursor-pointer">
        <rect x={HEAD + p.m * CELL + 3} y={HEAD + p.n * CELL + 3} width={CELL - 6} height={CELL - 6} rx="5" fill={fillOf(tone)} stroke={panStroke} strokeWidth={panStrokeWidth} />
        {panNumber}
      </g>
    );
  });
  const legLines = map(legs, ([a, b], i) => (
    <line key={`l${i}`} x1={cx(a.m)} y1={cy(a.n)} x2={cx(b.m)} y2={cy(b.n)} stroke="#e6a817" strokeWidth="2.5" strokeLinecap="round" opacity={0.7} pointerEvents="none" />
  ));
  const runArrows = map(range(size), (i) => {
    const rightArrow = runsRight(i) ? <text x={HEAD + size * CELL + TAIL / 2} y={cy(i) + 7}>›</text> : null;
    const downArrow = runsDown(i) ? <text x={cx(i)} y={HEAD + size * CELL + TAIL / 2 + 6}>⌄</text> : null;
    return (
      <g key={`o${i}`} fill="#c0392b" fontSize="20" fontWeight="bold" textAnchor="middle">
        {rightArrow}
        {downArrow}
      </g>
    );
  });
  return (
    <svg viewBox={`0 0 ${width} ${width}`} className={zig.svg()} role="img">
      <rect x={HEAD - 4} y={HEAD - 4} width={size * CELL + 8} height={size * CELL + 8} rx="8" fill="#8a6f55" />
      <text x={2} y={17} fontSize="18" fontWeight="bold" fill="#5b4632" className="dark:fill-[#d8c3a5]">{rowAxis}↓ {columnAxis}→</text>
      {fieldHeads}
      {panBoxes}
      {legLines}
      {runArrows}
    </svg>
  );
}
