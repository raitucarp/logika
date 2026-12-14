"use client";

import React from "react";
import { find, includes, indexOf, map } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { HUE, LighthouseSvg, PTL_VIEW, WallSvg, exampleOf, list, type PtlSceneProps } from "./ptl-scene-kit";

const START = 6;
const STEP = 14;
const WARM = "#FFE2A8";

const markOf = (t: Record<string, string>, shown: boolean, defined: boolean) =>
  match({ shown, defined })
    .with({ shown: false }, () => null)
    .with({ defined: true }, () => ({ text: t.definedMark ?? "↓", color: HUE.gold }))
    .otherwise(() => ({ text: t.undefinedMark ?? "↑", color: HUE.warn }));

/** Babak 1: lantern after lantern, the keeper looks up the book; the lamp answers, or stays dark (f(x)↑). */
export function BookScene({ frame, t }: PtlSceneProps) {
  const { signals, replies, book, colorOf } = exampleOf(t);
  const names = list(t.replyNames, "aman,batu,singgah,tunggu");
  const at = (x: string) => START + indexOf(signals, x) * STEP;
  const current = Math.floor((frame - START) / STEP);
  const asking = current >= 0 && current < signals.length ? signals[current] : null;
  const reply = asking ? find(book, { x: asking })?.y ?? null : null;
  const glow = asking ? grow(frame - START - current * STEP, 4, 8) : 0;
  const marks = frame > START + signals.length * STEP;
  const dom = map(book, "x");

  return (
    <svg viewBox={PTL_VIEW} style={{ width: "100%", height: "100%" }}>
      <WallSvg
        x={120}
        y={50}
        cell={40}
        signals={signals}
        replies={replies}
        colorOf={colorOf}
        title={t.bookTitle}
        sweep={asking ? current : -1}
        entries={map(book, (e) => ({ ...e, p: grow(frame, at(e.x) + 4, at(e.x) + 8), tone: marks ? ("gold" as const) : undefined }))}
        colMark={(x) => markOf(t, marks, includes(dom, x))}
      />
      <LighthouseSvg x={470} y={92} color={reply ? WARM : null} glow={glow} />
      {asking && (
        <g>
          <path d="M630 236 H676 L668 246 H638 Z" fill="#6b4a2b" />
          <line x1={653} y1={236} x2={653} y2={204} stroke="#6b4a2b" strokeWidth="2.5" />
          <circle cx={653} cy={200} r={7} fill={colorOf(asking)} stroke="#0f172a" strokeWidth="1.5" />
          <text x={700} y={130} fill={reply ? HUE.gold : HUE.warn} fontSize="21" fontWeight="bold">
            {reply ? `${asking} → ${reply}` : `${asking} → ${t.darkWord ?? "…"}`}
          </text>
          {reply && <text x={700} y={158} fill={HUE.ink} fontSize="16">{names[indexOf(replies, reply)]}</text>}
        </g>
      )}
      <text x={600} y={282} fill={HUE.gold} fontSize="20" fontWeight="bold" opacity={grow(frame, 82, 92)}>{t.domLine}</text>
      <text x={600} y={314} fill={HUE.warn} fontSize="20" fontWeight="bold" opacity={grow(frame, 90, 100)}>{t.darkLine}</text>
    </svg>
  );
}
