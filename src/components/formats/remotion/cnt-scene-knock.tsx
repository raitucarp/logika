"use client";

import React from "react";
import { clamp, map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { nobodysList } from "../labs/cnt-math";
import { CNT_VIEW, HUE, HouseSvg, ScrollSvg, exampleOf, plainGroup } from "./cnt-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const HOUSE = { x: 80, step: 140, y: 112 };
const START = 8;
const LEG = 20;
const WALK = 12;
const JALI_Y = 282;

/** Bang Jali: black pangsi, a red sash, a peci, and the gold scroll held up in one hand. */
function JaliSvg({ x }: { readonly x: number }) {
  return (
    <g>
      <rect x={x - 9} y={JALI_Y - 34} width={18} height={30} rx={6} fill="#26262C" stroke={HUE.muted} strokeWidth="1.5" />
      <rect x={x - 10} y={JALI_Y - 20} width={20} height={5} fill={HUE.coral} />
      <rect x={x - 8} y={JALI_Y - 6} width={6} height={8} fill="#26262C" />
      <rect x={x + 2} y={JALI_Y - 6} width={6} height={8} fill="#26262C" />
      <circle cx={x} cy={JALI_Y - 42} r={8} fill="#8A5A3A" />
      <rect x={x - 7} y={JALI_Y - 53} width={14} height={6} rx={2} fill="#111111" />
      <rect x={x + 12} y={JALI_Y - 48} width={8} height={22} rx={4} fill={HUE.gold} />
    </g>
  );
}

/**
 * Babak 3: Bang Jali carries the list nobody holds from door to door. At door x the riddle answers itself:
 * x is on its own list exactly when it is not on his, so his list differs from g(x) at x. No house holds it:
 * no g : A → ℘(A) is surjective, and A ≺ ℘(A).
 */
export function KnockScene({ frame, t }: ActProps) {
  const { shorts, grid } = exampleOf(t);
  const n = shorts.length;
  const bar = nobodysList(grid);
  const houseX = (k: number) => HOUSE.x + k * HOUSE.step;
  const leg = clamp(Math.floor((frame - START) / LEG), 0, n - 1);
  const from = leg === 0 ? 20 : houseX(leg - 1) + 34;
  const jaliX = from + (houseX(leg) + 34 - from) * grow(frame, START + leg * LEG, START + leg * LEG + WALK);
  const arrived = (k: number) => frame >= START + k * LEG + WALK;
  const endAt = START + n * LEG;
  const panelX = HOUSE.x + n * HOUSE.step + 30;

  const houses = map(range(n), (k) => {
    const houseGlow = arrived(k) && leg === k && frame < endAt ? 1 : 0;
    const verdictFill = grid[k][k] ? HUE.gold : HUE.coral;
    const verdict = fill((grid[k][k] ? t.memberLine : t.outsiderLine) ?? "", { x: shorts[k] });
    return (
      <g key={k}>
        <HouseSvg x={houseX(k)} y={HOUSE.y} mark={shorts[k]} isLit={grid[k][k]} glow={houseGlow} />
        <g opacity={grow(frame, START + k * LEG + WALK, START + k * LEG + WALK + 4)}>
          <text x={houseX(k)} y={HOUSE.y + 50} textAnchor="middle" fill={HUE.ink} fontSize="15">
            {fill(t.listLine ?? "", { x: shorts[k], list: plainGroup(shorts, grid[k]) })}
          </text>
          <text x={houseX(k)} y={HOUSE.y + 74} textAnchor="middle" fill={verdictFill} fontSize="14">
            {verdict}
          </text>
          <text x={houseX(k)} y={HOUSE.y + 98} textAnchor="middle" fill={HUE.coral} fontSize="15" fontWeight="bold">{fill(t.differLine ?? "", { x: shorts[k] })}</text>
        </g>
      </g>
    );
  });
  return (
    <svg viewBox={CNT_VIEW} style={FULL_SIZE}>
      <path d={`M0 ${JALI_Y + 4} H${panelX - 30}`} stroke={HUE.muted} strokeWidth="2" strokeDasharray="6 6" />
      {houses}
      <JaliSvg x={round(jaliX, 2)} />
      <text x={panelX + 80} y={40} textAnchor="middle" fill={HUE.gold} fontSize="15" fontWeight="bold">{t.barTitle}</text>
      <ScrollSvg x={panelX + 80} y={70} w={110} text={plainGroup(shorts, bar)} tone="gold" />
      <text x={panelX + 80} y={128} textAnchor="middle" fill={HUE.ink} fontSize="15" opacity={grow(frame, endAt, endAt + 6)}>{t.noneLine}</text>
      <text x={panelX + 80} y={166} textAnchor="middle" fill={HUE.teal} fontSize="22" fontWeight="bold" opacity={grow(frame, endAt + 6, endAt + 12)}>{t.cantorLine}</text>
      <text x={panelX + 80} y={200} textAnchor="middle" fill={HUE.muted} fontSize="14" opacity={grow(frame, endAt + 12, endAt + 18)}>{t.russellLine}</text>
    </svg>
  );
}
