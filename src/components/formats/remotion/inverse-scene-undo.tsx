"use client";

import React from "react";
import { map, range } from "lodash-es";
import { Cross } from "./prop-scene-kit";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { INVERSE_VIEW } from "./inverse-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { SIDE_X, xOf, Hop, Strip } from "./inverse-scene-undo-parts";
import * as Drawing from "@/components/ui/Drawing";

const UNDO_SCENE = {
  integerForth: { isUnder: false },
  integerBack: { isUnder: true },
  naturalForth: { isUnder: false },
  naturalBack: { isUnder: true },
  integerStrip: { from: -3, to: 4 },
  naturalStrip: { from: 0, to: 4 },
  lostHop: { first: 0, second: -1, isUnder: true },
  lostRing: { cx: xOf(-1), r: 18, fill: "none", stroke: TONE_HEX.coral, strokeWidth: "2.5", strokeDasharray: "5 4" },
  lostText: { x: xOf(-1), textAnchor: "middle", fill: TONE_HEX.coral, fontSize: "16", fontWeight: "bold" },
  lostCross: { centerX: xOf(-1) },
  forthText: { x: SIDE_X, fill: TONE_HEX.teal, fontSize: "16", fontWeight: "bold" },
  backText: { x: SIDE_X, fill: TONE_HEX.gold, fontSize: "16", fontWeight: "bold" },
  integerStamp: { x: SIDE_X, width: 240, tone: "teal" },
  naturalStamp: { x: SIDE_X, width: 240, tone: "coral" },
} as const;

/**
 * Babak 1: the successor f(x) = x + 1 hops forward, g(y) = y − 1 hops back. On ℤ every hop back lands,
 * so g undoes f; on ℕ the hop back from 0 falls off the strip: g(0) ∉ ℕ, so g is no function ℕ → ℕ.
 */
export function UndoScene({ frame, labels }: ActionProps) {
  const zY = 100;
  const naturalY = 236;
  const forthProgress = (index: number) => grow(frame, 4 + index * 3, 16 + index * 3);
  const backProgress = (index: number) => grow(frame, 34 + index * 3, 46 + index * 3);
  const fall = grow(frame, 62, 74);
  const renderIntegerForthHop = (integer: number, hopIndex: number) => {
    const integerForthKey = `zf${integer}`;
    const integerForthEnd = integer + 1;
    return (
      <Hop
        key={integerForthKey}
        first={integer}
        second={integerForthEnd}
        y={zY}
        progress={forthProgress(hopIndex)}
        {...UNDO_SCENE.integerForth}
      />
    );
  };
  const integerForthHops = map(range(-3, 4), renderIntegerForthHop);
  const renderIntegerBackHop = (integer: number, hopIndex: number) => {
    const integerBackKey = `zg${integer}`;
    const integerBackStart = integer + 1;
    return (
      <Hop
        key={integerBackKey}
        first={integerBackStart}
        second={integer}
        y={zY}
        progress={backProgress(hopIndex)}
        {...UNDO_SCENE.integerBack}
      />
    );
  };
  const integerBackHops = map(range(-3, 4), renderIntegerBackHop);
  const renderNaturalForthHop = (natural: number, hopIndex: number) => {
    const naturalForthKey = `nf${natural}`;
    const naturalForth = { second: natural + 1, y: naturalY, progress: forthProgress(hopIndex + 3) };
    return <Hop key={naturalForthKey} first={natural} {...naturalForth} {...UNDO_SCENE.naturalForth} />;
  };
  const naturalForthHops = map(range(0, 4), renderNaturalForthHop);
  const renderNaturalBackHop = (natural: number, hopIndex: number) => {
    const naturalBackKey = `ng${natural}`;
    const naturalBack = { first: natural + 1, y: naturalY, progress: backProgress(hopIndex + 3) };
    return <Hop key={naturalBackKey} {...naturalBack} second={natural} {...UNDO_SCENE.naturalBack} />;
  };
  const naturalBackHops = map(range(0, 4), renderNaturalBackHop);
  const integerStripLabel = labels.zLabel ?? "ℤ";
  const naturalStripLabel = labels.nLabel ?? "ℕ";
  const lostTextY = naturalY + 6;
  const lostCrossProgress = grow(frame, 74, 80);
  const forthText = { y: zY - 30, opacity: grow(frame, 10, 20) };
  const backText = { y: zY + 44, opacity: grow(frame, 40, 50) };
  const integerStamp = { y: zY + 4, progress: grow(frame, 56, 66) };
  const naturalStamp = { y: naturalY + 4, progress: grow(frame, 80, 90) };
  return (
    <Drawing.Canvas viewBox={INVERSE_VIEW} style={FULL_SIZE}>
      <Strip {...UNDO_SCENE.integerStrip} y={zY} label={integerStripLabel} />
      <Strip {...UNDO_SCENE.naturalStrip} y={naturalY} label={naturalStripLabel} />
      {integerForthHops}
      {integerBackHops}
      {naturalForthHops}
      {naturalBackHops}
      <Hop {...UNDO_SCENE.lostHop} y={naturalY} progress={fall} />
      <Drawing.Group opacity={fall}>
        <Drawing.Circle {...UNDO_SCENE.lostRing} cy={naturalY} />
        <Drawing.Text {...UNDO_SCENE.lostText} y={lostTextY}>
          −1
        </Drawing.Text>
      </Drawing.Group>
      <Cross {...UNDO_SCENE.lostCross} centerY={naturalY} progress={lostCrossProgress} />
      <Drawing.Text {...UNDO_SCENE.forthText} {...forthText}>
        {labels.fTag}
      </Drawing.Text>
      <Drawing.Text {...UNDO_SCENE.backText} {...backText}>
        {labels.gTag}
      </Drawing.Text>
      <Stamp {...UNDO_SCENE.integerStamp} {...integerStamp} text={labels.zStamp} />
      <Stamp {...UNDO_SCENE.naturalStamp} {...naturalStamp} text={labels.nStamp} />
    </Drawing.Canvas>
  );
}
