"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import {
  BoatSvg, EMPTY_TERNATE, EMPTY_TIDORE, HUE, Harbours, ROW, SBN_VIEW, TERNATE, TIDORE, TagSvg, ade, hamid, sailAt, slotX, ternateX, tidoreX, writeNum, type SbnSceneProps,
} from "./sbn-scene-kit";

const CROSS = 30;
const STAR = { x: 70, y: 172 };

/** An eight-pointed star of the navigator, `r` its outer radius. */
function Star({ r, opacity }: { r: number; opacity: number }) {
  const points = map(range(16), (i) => {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const d = i % 2 === 0 ? r : r * 0.42;
    return `${round(STAR.x + d * Math.cos(a), 2)},${round(STAR.y + d * Math.sin(a), 2)}`;
  });
  return (
    <g opacity={round(opacity, 2)}>
      <circle cx={STAR.x} cy={STAR.y} r={round(r * 1.5, 2)} fill={HUE.gold} opacity={0.18} />
      <polygon points={points.join(" ")} fill={HUE.gold} stroke="#FFF3C4" strokeWidth="1.5" />
    </g>
  );
}

/**
 * Babak 3: both fleets cross at once and pass each other mid-strait; empty berths remain on both sides, yet Om
 * Yusuf's star rises: ℤ⁺ ⪯ ℤ and ℤ ⪯ ℤ⁺, so ℤ⁺ ≈ ℤ by Schröder–Bernstein, a theorem trusted before it is proven.
 */
export function StarScene({ frame, t }: SbnSceneProps) {
  const k = (i: number) => (frame - 4 - i * 2) / CROSS;
  const marks = grow(frame, 44, 54);
  const rise = grow(frame, 50, 66);
  return (
    <svg viewBox={SBN_VIEW} style={{ width: "100%", height: "100%" }}>
      <Harbours t={t} emptyTernate={EMPTY_TERNATE} emptyTidore={EMPTY_TIDORE} fade={marks} />
      {map(TERNATE, (n, i) => {
        const at = sailAt({ x: ternateX(n), y: ROW.ternate }, { x: tidoreX(hamid(n)), y: ROW.tidore }, k(i), 26);
        return <BoatSvg key={`t${n}`} x={at.x} y={at.y} n={writeNum(n)} color={HUE.ternate} opacity={hamid(n) > 3 ? 1 - grow(k(i), 0.7, 1) : 1} />;
      })}
      {map(TIDORE, (z, i) => {
        const at = sailAt({ x: tidoreX(z), y: ROW.tidore }, { x: ternateX(ade(z)), y: ROW.ternate }, k(i), -26);
        return <BoatSvg key={`d${z}`} x={at.x} y={at.y} n={writeNum(z)} color={HUE.tidore} opacity={ade(z) > 7 ? 1 - grow(k(i), 0.7, 1) : 1} />;
      })}
      {map(EMPTY_TERNATE, (n) => <TagSvg key={`et${n}`} x={ternateX(n)} y={ROW.ternate + 34} text={t.emptyTag} color={HUE.ternate} opacity={marks} />)}
      {map(EMPTY_TIDORE, (z) => <TagSvg key={`ed${z}`} x={tidoreX(z)} y={ROW.tidore - 24} text={t.emptyTag} color={HUE.ternate} opacity={marks} />)}
      <Star r={14 + rise * 10} opacity={rise} />
      <text x={STAR.x} y={STAR.y + 46} textAnchor="middle" fill={HUE.gold} fontSize="15" fontWeight="bold" opacity={rise}>{t.yusuf}</text>
      <text x={slotX(3)} y={166} textAnchor="middle" fill={HUE.gold} fontSize="22" fontWeight="bold" opacity={grow(frame, 64, 76)}>{t.theoremLine}</text>
      <text x={slotX(3)} y={196} textAnchor="middle" fill={HUE.ink} fontSize="16" opacity={grow(frame, 80, 92)}>{t.trustLine}</text>
    </svg>
  );
}
