"use client";

import React from "react";
import { constant, find, includes, indexOf, map } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { LighthouseSvg } from "./partial-function-scene-kit";
import { WallSvg } from "./partial-function-scene-wall";
import { HUE, PARTIAL_FUNCTION_VIEW, exampleOf, list } from "./partial-function-scene-kit-parts";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface Entry {
  x: string;
  y: string;
}

const START = 6;
const STEP = 14;
const WARM = "#FFE2A8";

const markOf = ({ definedMark, undefinedMark }: StageLabels, isShown: boolean, isDefined: boolean) => {
  const whenDefined = () => ({ text: definedMark ?? "↓", color: HUE.gold });
  const otherwiseUndefinedMark = () => ({ text: undefinedMark ?? "↑", color: HUE.warn });
  return match({ isShown, isDefined })
    .with({ isShown: false }, constant(null))
    .with({ isDefined: true }, whenDefined)
    .otherwise(otherwiseUndefinedMark);
};

const BOOK_SCENE = {
  nameText: { x: 700, y: 158, fill: HUE.ink, fontSize: "16" },
  hull: { d: "M630 236 H676 L668 246 H638 Z", fill: "#6b4a2b" },
  mast: { x1: 653, y1: 236, x2: 653, y2: 204, stroke: "#6b4a2b", strokeWidth: "2.5" },
  lantern: { cx: 653, cy: 200, r: 7, stroke: "#0f172a", strokeWidth: "1.5" },
  answerText: { x: 700, y: 130, fontSize: "21", fontWeight: "bold" },
  wall: { x: 120, y: 50, cell: 40 },
  lighthouse: { x: 470, y: 92 },
  domainText: { x: 600, y: 282, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  darkText: { x: 600, y: 314, fill: HUE.warn, fontSize: "20", fontWeight: "bold" },
} as const;

/** Babak 1: lantern after lantern, the keeper looks up the book; the lamp answers, or stays dark (f(x)↑). */
export function BookScene({ frame, labels }: ActionProps) {
  const { signals, replies, book, colorOf } = exampleOf(labels);
  const names = list(labels.replyNames, "aman,batu,singgah,tunggu");
  const at = (x: string) => START + indexOf(signals, x) * STEP;
  const current = Math.floor((frame - START) / STEP);
  const asking = current >= 0 && current < signals.length ? signals[current] : null;
  const reply = asking ? (find(book, { x: asking })?.y ?? null) : null;
  const glow = asking ? grow(frame - START - current * STEP, 4, 8) : 0;
  const hasMarks = frame > START + signals.length * STEP;
  const definedSignals = map(book, "x");
  const verdictOf = (signal: string) => markOf(labels, hasMarks, includes(definedSignals, signal));

  const sweepColumn = asking ? current : -1;
  const createBookEntry = (entry: Entry) => ({
    ...entry,
    progress: grow(frame, at(entry.x) + 4, at(entry.x) + 8),
    tone: hasMarks ? ("gold" as const) : undefined,
  });
  const bookEntries = map(book, createBookEntry);
  const lampColor = reply ? WARM : null;
  const replyFill = reply ? HUE.gold : HUE.warn;
  const replyText = reply ? `${asking} → ${reply}` : `${asking} → ${labels.darkWord ?? "…"}`;
  const replyName = reply ? (
    <Drawing.Text {...BOOK_SCENE.nameText}>{names[indexOf(replies, reply)]}</Drawing.Text>
  ) : null;
  const askingBoat = asking ? (
    <Drawing.Group>
      <Drawing.Path {...BOOK_SCENE.hull} />
      <Drawing.Line {...BOOK_SCENE.mast} />
      <Drawing.Circle {...BOOK_SCENE.lantern} fill={colorOf(asking)} />
      <Drawing.Text {...BOOK_SCENE.answerText} fill={replyFill}>
        {replyText}
      </Drawing.Text>
      {replyName}
    </Drawing.Group>
  ) : null;
  const domainTextOpacity = grow(frame, 82, 92);
  const darkTextOpacity = grow(frame, 90, 100);
  return (
    <Drawing.Canvas viewBox={PARTIAL_FUNCTION_VIEW} style={FULL_SIZE}>
      <WallSvg
        {...BOOK_SCENE.wall}
        signals={signals}
        replies={replies}
        colorOf={colorOf}
        title={labels.bookTitle}
        sweep={sweepColumn}
        entries={bookEntries}
        columnMark={verdictOf}
      />
      <LighthouseSvg {...BOOK_SCENE.lighthouse} color={lampColor} glow={glow} />
      {askingBoat}
      <Drawing.Text {...BOOK_SCENE.domainText} opacity={domainTextOpacity}>
        {labels.domLine}
      </Drawing.Text>
      <Drawing.Text {...BOOK_SCENE.darkText} opacity={darkTextOpacity}>
        {labels.darkLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
