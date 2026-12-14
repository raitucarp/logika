"use client";

import React from "react";
import { map } from "lodash-es";
import { grow } from "./prop-scene-kit";
import {
  BoatSvg, EMPTY_TERNATE, EMPTY_TIDORE, HUE, Harbours, ROW, SBN_VIEW, TERNATE, TIDORE, TagSvg, ade, hamid, sailAt, slotX, ternateX, tidoreX, writeNum, type SbnSceneProps,
} from "./sbn-scene-kit";

/** Frames: when the first boat leaves, the gap between boats, how long a crossing takes. */
const START = 14;
const STAGGER = 5;
const CROSS = 34;

/**
 * Babak 1 (forth) and Babak 2 (back): one fleet crosses the strait to the other's berths. Kapita Hamid's f(n) = n
 * takes Ternate's boats to Tidore's berths 1, 2, 3, … (berths 0 and the southern ones stay empty); Nona Ade's g
 * takes Tidore's boats to Ternate's even and odd berths from 2 on (berth 1 stays empty). Boats bound beyond the
 * rows shown sail on into the "…".
 */
export function CrossScene({ frame, t, dir }: SbnSceneProps & { dir: "forth" | "back" }) {
  const forth = dir === "forth";
  const boats = forth
    ? map(TERNATE, (n) => ({ n, from: { x: ternateX(n), y: ROW.ternate }, to: { x: tidoreX(hamid(n)), y: ROW.tidore }, beyond: hamid(n) > 3 }))
    : map(TIDORE, (z) => ({ n: z, from: { x: tidoreX(z), y: ROW.tidore }, to: { x: ternateX(ade(z)), y: ROW.ternate }, beyond: ade(z) > 7 }));
  const tag = grow(frame, 70, 80);
  const empty = forth ? EMPTY_TIDORE : EMPTY_TERNATE;
  const emptyX = (v: number) => (forth ? tidoreX(v) : ternateX(v));

  return (
    <svg viewBox={SBN_VIEW} style={{ width: "100%", height: "100%" }}>
      <text x={24} y={30} fill={HUE.gold} fontSize="19" fontWeight="bold" opacity={grow(frame, 0, 10)}>{forth ? t.forthTitle : t.backTitle}</text>
      <Harbours t={t} emptyTernate={forth ? [] : EMPTY_TERNATE} emptyTidore={forth ? EMPTY_TIDORE : []} fade={tag} />
      {map(boats, (b, i) => {
        const k = (frame - START - i * STAGGER) / CROSS;
        const at = sailAt(b.from, b.to, k, forth ? 26 : -26);
        const fade = b.beyond ? 1 - grow(k, 0.7, 1) : 1;
        return <BoatSvg key={b.n} x={at.x} y={at.y} n={writeNum(b.n)} color={forth ? HUE.ternate : HUE.tidore} opacity={fade} />;
      })}
      {map(empty, (v) => (
        <TagSvg key={v} x={emptyX(v)} y={forth ? ROW.tidore - 24 : ROW.ternate + 34} text={t.emptyTag} color={HUE.ternate} opacity={tag} />
      ))}
      <text x={slotX(3)} y={178} textAnchor="middle" fill={HUE.gold} fontSize="22" fontWeight="bold" opacity={grow(frame, 86, 96)}>
        {forth ? t.forthResult : t.backResult}
      </text>
    </svg>
  );
}
