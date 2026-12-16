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
const at = (n: number, p: RatPair) => ({ x: LEFT + (p.a + n) * S, y: TOP + (n - p.b) * S });

/** The class of p as the line through the origin, drawn across the whole window in both directions. */
function ClassLine({ n, p, color }: { n: number; p: RatPair; color: string }) {
  const s = simplest(p);
  const k = (n + 0.45) / Math.max(Math.abs(s.a), Math.abs(s.b));
  const from = at(n, { a: -s.a * k, b: -s.b * k });
  const to = at(n, { a: s.a * k, b: s.b * k });
  return <line x1={round(from.x, 2)} y1={round(from.y, 2)} x2={round(to.x, 2)} y2={round(to.y, 2)} stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.55" />;
}

/** A pair's tag beside it (plain text), to the right of points on the left half and to the left of the others. */
function Tag({ n, p, text, color, below }: { n: number; p: RatPair; text: string; color: string; below: boolean }) {
  const { x, y } = at(n, p);
  const right = p.a <= 0;
  const w = text.length * 10 + 14;
  const tx = right ? x + 10 : x - 10 - w;
  const ty = below ? y + 10 : y - 34;
  return (
    <g pointerEvents="none">
      <rect x={tx} y={ty} width={w} height={24} rx={8} fill="var(--bg-surface)" stroke={color} strokeWidth="2" />
      <text x={tx + w / 2} y={ty + 17} textAnchor="middle" fontSize="16" fontWeight="bold" fill={INK}>{text}</text>
    </g>
  );
}

interface RatLatticeSvgProps {
  lattice: RatLattice;
  n: number;
  axisA: string;
  axisB: string;
  pairText: (p: RatPair) => string;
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

  return (
    <svg viewBox={`0 0 ${LEFT + span + 18} ${TOP + span + 54}`} className={rat.svg()} role="group" aria-label={`${axisA} · ${axisB}`}>
      <rect x={LEFT - S / 2} y={origin.y - 11} width={span + S} height={22} rx={8} fill={RED} opacity="0.14" />
      <line x1={LEFT - S / 2} y1={origin.y} x2={LEFT + span + S / 2} y2={origin.y} stroke={RED} strokeWidth="1.5" strokeDasharray="5 4" />
      <line x1={origin.x} y1={TOP - S / 2} x2={origin.x} y2={TOP + span + S / 2} stroke={MUTED} strokeWidth="1.2" />
      {first && <ClassLine n={n} p={first} color={GOLD} />}
      {second && secondClass.length > 0 && <ClassLine n={n} p={second} color={TEAL} />}
      {map(windowPoints(win), (p) => {
        const { x, y } = at(n, p);
        const t = tone(p);
        const label = pairText(p);
        return (
          <g
            key={`${p.a},${p.b}`}
            className={rat.node()}
            role="button"
            tabIndex={0}
            aria-label={label}
            onClick={() => lattice.click(p)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && lattice.click(p)}
          >
            <circle cx={x} cy={y} r={13} fill="transparent" />
            <circle className="rat-ring" cx={x} cy={y} r={10} fill="none" stroke={t === "forbidden" ? RED : GOLD} strokeWidth="2" opacity="0" />
            {t === "forbidden" ? (
              <path d={`M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`} stroke={RED} strokeWidth="2" />
            ) : (
              <circle cx={x} cy={y} r={t === "plain" ? 3.5 : 6.5} fill={match(t).with("gold", () => GOLD).with("teal", () => TEAL).otherwise(() => MUTED)} />
            )}
          </g>
        );
      })}
      {first && <circle cx={at(n, first).x} cy={at(n, first).y} r={10} fill="none" stroke={GOLD} strokeWidth="3" pointerEvents="none" />}
      {second && <circle cx={at(n, second).x} cy={at(n, second).y} r={10} fill="none" stroke={TEAL} strokeWidth="3" pointerEvents="none" />}
      {first && <Tag n={n} p={first} text={pairText(first)} color={GOLD} below={false} />}
      {second && <Tag n={n} p={second} text={pairText(second)} color={TEAL} below />}
      {map(range(-n, n + 1, 2), (a) => (
        <text key={`a${a}`} x={at(n, { a, b: 0 }).x} y={TOP + span + 26} textAnchor="middle" fontSize="16" fill={MUTED}>{writeNum(a)}</text>
      ))}
      {map(range(-n, n + 1, 2), (b) => (
        <text key={`b${b}`} x={LEFT - 22} y={at(n, { a: 0, b }).y + 5} textAnchor="middle" fontSize="16" fill={b === 0 ? RED : MUTED}>{writeNum(b)}</text>
      ))}
      <text x={LEFT + span} y={TOP + span + 48} textAnchor="end" fontSize="16" fontWeight="bold" fill={INK}>{axisA}</text>
      <text x={origin.x + 8} y={TOP - 16} fontSize="16" fontWeight="bold" fill={INK}>{axisB}</text>
    </svg>
  );
}
