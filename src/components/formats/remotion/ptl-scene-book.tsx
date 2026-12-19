"use client";

import React from "react";
import { find, includes, indexOf, map } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { LighthouseSvg } from "./ptl-scene-kit";
import { WallSvg } from "./ptl-scene-wall";
import { HUE, PTL_VIEW, exampleOf, list } from "./ptl-scene-kit-parts";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const START = 6;
const STEP = 14;
const WARM = "#FFE2A8";

const markOf = ({ definedMark, undefinedMark }: StageLabels, isShown: boolean, isDefined: boolean) =>
  match({ isShown, isDefined })
    .with({ isShown: false }, () => null)
    .with({ isDefined: true }, () => ({ text: definedMark ?? "↓", color: HUE.gold }))
    .otherwise(() => ({ text: undefinedMark ?? "↑", color: HUE.warn }));

const BOOK_SCENE = {
  nameText: { x: 700, y: 158, fill: HUE.ink, fontSize: "16" },
  hull: { d: "M630 236 H676 L668 246 H638 Z", fill: "#6b4a2b" },
  mast: { x1: 653, y1: 236, x2: 653, y2: 204, stroke: "#6b4a2b", strokeWidth: "2.5" },
  lantern: { cx: 653, cy: 200, r: 7, stroke: "#0f172a", strokeWidth: "1.5" },
  answerText: { x: 700, y: 130, fontSize: "21", fontWeight: "bold" },
  wall: { x: 120, y: 50, cell: 40 },
  lighthouse: { x: 470, y: 92 },
  domText: { x: 600, y: 282, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  darkText: { x: 600, y: 314, fill: HUE.warn, fontSize: "20", fontWeight: "bold" },
} as const;

/** Babak 1: lantern after lantern, the keeper looks up the book; the lamp answers, or stays dark (f(x)↑). */
export function BookScene({ frame, t }: ActProps) {
  const { signals, replies, book, colorOf } = exampleOf(t);
  const names = list(t.replyNames, "aman,batu,singgah,tunggu");
  const at = (x: string) => START + indexOf(signals, x) * STEP;
  const current = Math.floor((frame - START) / STEP);
  const asking = current >= 0 && current < signals.length ? signals[current] : null;
  const reply = asking ? (find(book, { x: asking })?.y ?? null) : null;
  const glow = asking ? grow(frame - START - current * STEP, 4, 8) : 0;
  const hasMarks = frame > START + signals.length * STEP;
  const dom = map(book, "x");

  const sweepColumn = asking ? current : -1;
  const bookEntries = map(book, (e) => ({
    ...e,
    p: grow(frame, at(e.x) + 4, at(e.x) + 8),
    tone: hasMarks ? ("gold" as const) : undefined,
  }));
  const lampColor = reply ? WARM : null;
  const replyFill = reply ? HUE.gold : HUE.warn;
  const replyText = reply ? `${asking} → ${reply}` : `${asking} → ${t.darkWord ?? "…"}`;
  const replyName = reply ? <text {...BOOK_SCENE.nameText}>{names[indexOf(replies, reply)]}</text> : null;
  const askingBoat = asking ? (
    <g>
      <path {...BOOK_SCENE.hull} />
      <line {...BOOK_SCENE.mast} />
      <circle {...BOOK_SCENE.lantern} fill={colorOf(asking)} />
      <text {...BOOK_SCENE.answerText} fill={replyFill}>
        {replyText}
      </text>
      {replyName}
    </g>
  ) : null;
  const domTextOpacity = grow(frame, 82, 92);
  const darkTextOpacity = grow(frame, 90, 100);
  return (
    <svg viewBox={PTL_VIEW} style={FULL_SIZE}>
      <WallSvg
        {...BOOK_SCENE.wall}
        signals={signals}
        replies={replies}
        colorOf={colorOf}
        title={t.bookTitle}
        sweep={sweepColumn}
        entries={bookEntries}
        colMark={(x) => markOf(t, hasMarks, includes(dom, x))}
      />
      <LighthouseSvg {...BOOK_SCENE.lighthouse} color={lampColor} glow={glow} />
      {askingBoat}
      <text {...BOOK_SCENE.domText} opacity={domTextOpacity}>
        {t.domLine}
      </text>
      <text {...BOOK_SCENE.darkText} opacity={darkTextOpacity}>
        {t.darkLine}
      </text>
    </svg>
  );
}
