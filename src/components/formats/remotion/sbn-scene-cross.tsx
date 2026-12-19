"use client";

import React from "react";
import { map } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { BoatSvg, Harbours, TagSvg } from "./sbn-scene-kit";
import {
  EMPTY_TERNATE,
  EMPTY_TIDORE,
  HUE,
  ROW,
  SBN_VIEW,
  TERNATE,
  TIDORE,
  ade,
  hamid,
  sailAt,
  slotX,
  ternateX,
  tidoreX,
  writeNum,
} from "./sbn-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** Frames: when the first boat leaves, the gap between boats, how long a crossing takes. */
const START = 14;
const STAGGER = 5;
const CROSS = 34;

const CROSS_SCENE = {
  titleText: { x: 24, y: 30, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  resultText: { x: slotX(3), y: 178, textAnchor: "middle", fill: HUE.gold, fontSize: "22", fontWeight: "bold" },
} as const;

/**
 * Babak 1 (forth) and Babak 2 (back): one fleet crosses the strait to the other's berths. Kapita Hamid's f(n) = n
 * takes Ternate's boats to Tidore's berths 1, 2, 3, … (berths 0 and the southern ones stay empty); Nona Ade's g
 * takes Tidore's boats to Ternate's even and odd berths from 2 on (berth 1 stays empty). Boats bound beyond the
 * rows shown sail on into the "…".
 */
export function CrossScene({ frame, t, dir }: ActProps & { dir: "forth" | "back" }) {
  const isForth = dir === "forth";
  const boats = isForth
    ? map(TERNATE, (n) => ({
        n,
        from: { x: ternateX(n), y: ROW.ternate },
        to: { x: tidoreX(hamid(n)), y: ROW.tidore },
        isBeyond: hamid(n) > 3,
      }))
    : map(TIDORE, (z) => ({
        n: z,
        from: { x: tidoreX(z), y: ROW.tidore },
        to: { x: ternateX(ade(z)), y: ROW.ternate },
        isBeyond: ade(z) > 7,
      }));
  const tag = grow(frame, 70, 80);
  const empty = isForth ? EMPTY_TIDORE : EMPTY_TERNATE;
  const emptyX = (v: number) => (isForth ? tidoreX(v) : ternateX(v));

  const sceneTitle = isForth ? t.forthTitle : t.backTitle;
  const emptyTernate = isForth ? [] : EMPTY_TERNATE;
  const emptyTidore = isForth ? EMPTY_TIDORE : [];
  const fleet = map(boats, ({ from, to, isBeyond, n }, i) => {
    const k = (frame - START - i * STAGGER) / CROSS;
    const at = sailAt(from, to, k, isForth ? 26 : -26);
    const fade = isBeyond ? 1 - grow(k, 0.7, 1) : 1;
    const boatColor = isForth ? HUE.ternate : HUE.tidore;
    return <BoatSvg key={n} x={at.x} y={at.y} n={writeNum(n)} color={boatColor} opacity={fade} />;
  });
  const emptyTags = map(empty, (v) => {
    const tagY = isForth ? ROW.tidore - 24 : ROW.ternate + 34;
    return <TagSvg key={v} x={emptyX(v)} y={tagY} text={t.emptyTag} color={HUE.ternate} opacity={tag} />;
  });
  const sceneResult = isForth ? t.forthResult : t.backResult;
  const titleTextOpacity = grow(frame, 0, 10);
  const resultTextOpacity = grow(frame, 86, 96);
  return (
    <svg viewBox={SBN_VIEW} style={FULL_SIZE}>
      <text {...CROSS_SCENE.titleText} opacity={titleTextOpacity}>
        {sceneTitle}
      </text>
      <Harbours t={t} emptyTernate={emptyTernate} emptyTidore={emptyTidore} fade={tag} />
      {fleet}
      {emptyTags}
      <text {...CROSS_SCENE.resultText} opacity={resultTextOpacity}>
        {sceneResult}
      </text>
    </svg>
  );
}
