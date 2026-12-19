"use client";

import React from "react";
import { map, range } from "lodash-es";
import { Cross } from "./prop-scene-kit";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { Stamp } from "./tre-scene-kit";
import { INV_VIEW } from "./inv-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";
import { SIDE_X, xOf, Hop, Strip } from "./inv-scene-undo-parts";

const UNDO_SCENE = {
  integerForth: { isUnder: false },
  integerBack: { isUnder: true },
  naturalForth: { isUnder: false },
  naturalBack: { isUnder: true },
  integerStrip: { from: -3, to: 4 },
  naturalStrip: { from: 0, to: 4 },
  lostHop: { a: 0, b: -1, isUnder: true },
  lostRing: { cx: xOf(-1), r: 18, fill: "none", stroke: TONE_HEX.coral, strokeWidth: "2.5", strokeDasharray: "5 4" },
  lostText: { x: xOf(-1), textAnchor: "middle", fill: TONE_HEX.coral, fontSize: "16", fontWeight: "bold" },
  lostCross: { cx: xOf(-1) },
  forthText: { x: SIDE_X, fill: TONE_HEX.teal, fontSize: "16", fontWeight: "bold" },
  backText: { x: SIDE_X, fill: TONE_HEX.gold, fontSize: "16", fontWeight: "bold" },
  integerStamp: { x: SIDE_X, width: 240, tone: "teal" },
  naturalStamp: { x: SIDE_X, width: 240, tone: "coral" },
} as const;

/**
 * Babak 1: the successor f(x) = x + 1 hops forward, g(y) = y − 1 hops back. On ℤ every hop back lands,
 * so g undoes f; on ℕ the hop back from 0 falls off the strip: g(0) ∉ ℕ, so g is no function ℕ → ℕ.
 */
export function UndoScene({ frame, t }: ActProps) {
  const zY = 100;
  const nY = 236;
  const fP = (i: number) => grow(frame, 4 + i * 3, 16 + i * 3);
  const gP = (i: number) => grow(frame, 34 + i * 3, 46 + i * 3);
  const fall = grow(frame, 62, 74);
  const integerForthHops = map(range(-3, 4), (n, i) => {
    const integerForthKey = `zf${n}`;
    const integerForthB = n + 1;
    return <Hop key={integerForthKey} a={n} b={integerForthB} y={zY} p={fP(i)} {...UNDO_SCENE.integerForth} />;
  });
  const integerBackHops = map(range(-3, 4), (n, i) => {
    const integerBackKey = `zg${n}`;
    const integerBackA = n + 1;
    return <Hop key={integerBackKey} a={integerBackA} b={n} y={zY} p={gP(i)} {...UNDO_SCENE.integerBack} />;
  });
  const naturalForthHops = map(range(0, 4), (n, i) => {
    const naturalForthKey = `nf${n}`;
    const naturalForth = { b: n + 1, y: nY, p: fP(i + 3) };
    return <Hop key={naturalForthKey} a={n} {...naturalForth} {...UNDO_SCENE.naturalForth} />;
  });
  const naturalBackHops = map(range(0, 4), (n, i) => {
    const naturalBackKey = `ng${n}`;
    const naturalBack = { a: n + 1, y: nY, p: gP(i + 3) };
    return <Hop key={naturalBackKey} {...naturalBack} b={n} {...UNDO_SCENE.naturalBack} />;
  });
  const integerStripLabel = t.zLabel ?? "ℤ";
  const naturalStripLabel = t.nLabel ?? "ℕ";
  const lostTextY = nY + 6;
  const lostCrossP = grow(frame, 74, 80);
  const forthText = { y: zY - 30, opacity: grow(frame, 10, 20) };
  const backText = { y: zY + 44, opacity: grow(frame, 40, 50) };
  const integerStamp = { y: zY + 4, p: grow(frame, 56, 66) };
  const naturalStamp = { y: nY + 4, p: grow(frame, 80, 90) };
  return (
    <svg viewBox={INV_VIEW} style={FULL_SIZE}>
      <Strip {...UNDO_SCENE.integerStrip} y={zY} label={integerStripLabel} />
      <Strip {...UNDO_SCENE.naturalStrip} y={nY} label={naturalStripLabel} />
      {integerForthHops}
      {integerBackHops}
      {naturalForthHops}
      {naturalBackHops}
      <Hop {...UNDO_SCENE.lostHop} y={nY} p={fall} />
      <g opacity={fall}>
        <circle {...UNDO_SCENE.lostRing} cy={nY} />
        <text {...UNDO_SCENE.lostText} y={lostTextY}>
          −1
        </text>
      </g>
      <Cross {...UNDO_SCENE.lostCross} cy={nY} p={lostCrossP} />
      <text {...UNDO_SCENE.forthText} {...forthText}>
        {t.fTag}
      </text>
      <text {...UNDO_SCENE.backText} {...backText}>
        {t.gTag}
      </text>
      <Stamp {...UNDO_SCENE.integerStamp} {...integerStamp} text={t.zStamp} />
      <Stamp {...UNDO_SCENE.naturalStamp} {...naturalStamp} text={t.nStamp} />
    </svg>
  );
}
