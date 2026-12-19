"use client";

import React from "react";
import { isEqual, map, range, round, some } from "lodash-es";
import { match } from "ts-pattern";
import { isPair, simplest, windowPoints, writeNum, type RatPair } from "./rat-math";
import type { RatLattice } from "./use-rat-lattice";
import { rat } from "./RationalsLabs.styles";

const INK = "var(--ink-secondary)";
const MUTED = "var(--ink-muted)";
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const RED = "var(--accent-primary)";
const S = 28;
const LEFT = 40;
const TOP = 34;

/** Where a pair sits: a to the right, b upwards, the origin in the middle. */
const at = (n: number, { a, b }: RatPair) => ({ x: LEFT + (a + n) * S, y: TOP + (n - b) * S });

/** The class of p as the line through the origin, drawn across the whole window in both directions. */
function ClassLine({ n, p, color }: { readonly n: number; readonly p: RatPair; readonly color: string }) {
  const s = simplest(p);
  const k = (n + 0.45) / Math.max(Math.abs(s.a), Math.abs(s.b));
  const from = at(n, { a: -s.a * k, b: -s.b * k });
  const to = at(n, { a: s.a * k, b: s.b * k });
  return <line x1={round(from.x, 2)} y1={round(from.y, 2)} x2={round(to.x, 2)} y2={round(to.y, 2)} stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.55" />;
}

/** A pair's tag beside it (plain text), to the right of points on the left half and to the left of the others. */
function Tag({ n, p, text, color, isBelow }: { readonly n: number; readonly p: RatPair; readonly text: string; readonly color: string; readonly isBelow: boolean }) {
  const { x, y } = at(n, p);
  const isRight = p.a <= 0;
  const w = text.length * 10 + 14;
  const tx = isRight ? x + 10 : x - 10 - w;
  const ty = isBelow ? y + 10 : y - 34;
  return (
    <g pointerEvents="none">
      <rect x={tx} y={ty} width={w} height={24} rx={8} fill="var(--bg-surface)" stroke={color} strokeWidth="2" />
      <text x={tx + w / 2} y={ty + 17} textAnchor="middle" fontSize="16" fontWeight="bold" fill={INK}>{text}</text>
    </g>
  );
}

interface RatLatticeSvgProps {
  readonly lattice: RatLattice;
  readonly n: number;
  readonly axisA: string;
  readonly axisB: string;
  readonly pairText: (p: RatPair) => string;
}

/** The pegboard of pairs ⟨a, b⟩: the row b = 0 crossed out, a picked class lit as a line through the origin. */
export function RatLatticeSvg({ lattice, n, axisA, axisB, pairText }: RatLatticeSvgProps) {
  const { first, second, firstClass, secondClass, win } = lattice;
  const span = 2 * n * S;
  const inFirst = (p: RatPair) => some(firstClass, (q) => isEqual(q, p));
  const inSecond = (p: RatPair) => some(secondClass, (q) => isEqual(q, p));
  const tone = (p: RatPair) =>
    match(p)
      .when((q) => !isPair(q), () => "forbidden" as const)
      .when(inFirst, () => "gold" as const)
      .when(inSecond, () => "teal" as const)
      .otherwise(() => "plain" as const);
  const origin = at(n, { a: 0, b: 0 });

  const firstLine = first ? <ClassLine n={n} p={first} color={GOLD} /> : null;
  const secondLine = second && secondClass.length > 0 ? <ClassLine n={n} p={second} color={TEAL} /> : null;
  const latticePoints = map(windowPoints(win), (p) => {
    const { x, y } = at(n, p);
    const t = tone(p);
    const label = pairText(p);
    const clickPoint = () => lattice.click(p);
    const pressPoint = ({ key }: React.KeyboardEvent<SVGGElement>) => (key === "Enter" || key === " ") && lattice.click(p);
    const pointStroke = t === "forbidden" ? RED : GOLD;
    const pointRadius = t === "plain" ? 3.5 : 6.5;
    const pointFill = match(t).with("gold", () => GOLD).with("teal", () => TEAL).otherwise(() => MUTED);
    const pointMark = t === "forbidden" ? (
      <path d={`M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`} stroke={RED} strokeWidth="2" />
    ) : (
      <circle cx={x} cy={y} r={pointRadius} fill={pointFill} />
    );
    return (
      <g
        key={`${p.a},${p.b}`}
        className={rat.node()}
        role="button"
        tabIndex={0}
        aria-label={label}
        onClick={clickPoint}
        onKeyDown={pressPoint}
      >
        <circle cx={x} cy={y} r={13} fill="transparent" />
        <circle className="rat-ring" cx={x} cy={y} r={10} fill="none" stroke={pointStroke} strokeWidth="2" opacity="0" />
        {pointMark}
      </g>
    );
  });
  const firstRing = first ? <circle cx={at(n, first).x} cy={at(n, first).y} r={10} fill="none" stroke={GOLD} strokeWidth="3" pointerEvents="none" /> : null;
  const secondRing = second ? <circle cx={at(n, second).x} cy={at(n, second).y} r={10} fill="none" stroke={TEAL} strokeWidth="3" pointerEvents="none" /> : null;
  const firstTag = first ? <Tag n={n} p={first} text={pairText(first)} color={GOLD} isBelow={false} /> : null;
  const secondTag = second ? <Tag n={n} p={second} text={pairText(second)} color={TEAL} isBelow /> : null;
  const columnLabels = map(range(-n, n + 1, 2), (a) => (
    <text key={`a${a}`} x={at(n, { a, b: 0 }).x} y={TOP + span + 26} textAnchor="middle" fontSize="16" fill={MUTED}>{writeNum(a)}</text>
  ));
  const rowLabels = map(range(-n, n + 1, 2), (b) => {
    const rowFill = b === 0 ? RED : MUTED;
    return (
      <text key={`b${b}`} x={LEFT - 22} y={at(n, { a: 0, b }).y + 5} textAnchor="middle" fontSize="16" fill={rowFill}>{writeNum(b)}</text>
    );
  });
  return (
    <svg viewBox={`0 0 ${LEFT + span + 18} ${TOP + span + 54}`} className={rat.svg()} role="group" aria-label={`${axisA} · ${axisB}`}>
      <rect x={LEFT - S / 2} y={origin.y - 11} width={span + S} height={22} rx={8} fill={RED} opacity="0.14" />
      <line x1={LEFT - S / 2} y1={origin.y} x2={LEFT + span + S / 2} y2={origin.y} stroke={RED} strokeWidth="1.5" strokeDasharray="5 4" />
      <line x1={origin.x} y1={TOP - S / 2} x2={origin.x} y2={TOP + span + S / 2} stroke={MUTED} strokeWidth="1.2" />
      {firstLine}
      {secondLine}
      {latticePoints}
      {firstRing}
      {secondRing}
      {firstTag}
      {secondTag}
      {columnLabels}
      {rowLabels}
      <text x={LEFT + span} y={TOP + span + 48} textAnchor="end" fontSize="16" fontWeight="bold" fill={INK}>{axisA}</text>
      <text x={origin.x + 8} y={TOP - 16} fontSize="16" fontWeight="bold" fill={INK}>{axisB}</text>
    </svg>
  );
}
