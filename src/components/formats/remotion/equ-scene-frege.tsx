"use client";

import React from "react";
import { floor, join, map, range, round } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit";
import { BowlSvg, EQU_VIEW, GuestSvg, HUE, PlateSvg } from "./equ-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const GUESTS = 8;
const X0 = 120;
const STEP = 82;
const ROW_Y = 150;
/** Frame Inaq Sinah sets the kobokan of guest i, and the frames Amaq Jamil needs for one count. */
const setAt = (i: number) => 14 + i * 9;
const COUNT_EVERY = 13;

/**
 * Babak 1: Frege at the begibung. Inaq Sinah walks the row and sets one kobokan right of each plate, never
 * counting; cords appear one by one. Amaq Jamil counts slowly in the corner and is still counting when she is done.
 */
export function FregeScene({ frame, t }: ActProps) {
  const walked = interpolate(frame, [setAt(0) - 8, setAt(GUESTS - 1)], [X0 - 70, X0 + (GUESTS - 1) * STEP + 26], CLAMP);
  const counted = Math.min(GUESTS, floor(Math.max(0, frame - 10) / COUNT_EVERY));
  const guests = map(range(GUESTS), (i) => {
    const x = X0 + i * STEP;
    const s = grow(frame, setAt(i), setAt(i) + 5);
    const guestGlow = s > 0 ? 1 - grow(frame, setAt(i) + 5, setAt(i) + 20) : 0;
    const guestCord = s > 0 ? <line x1={x} y1={ROW_Y - 4} x2={x + 26} y2={ROW_Y + 38} stroke={HUE.teal} strokeWidth="2.5" opacity={round(s, 2)} /> : null;
    return (
      <g key={i}>
        <GuestSvg x={x} y={ROW_Y - 14} glow={guestGlow} />
        <PlateSvg x={x} y={ROW_Y + 26} />
        {guestCord}
        <BowlSvg x={x + 26} y={ROW_Y + 46} s={s} />
      </g>
    );
  });
  const countedNumbers = counted > 0 ? `${join(range(1, counted + 1), ", ")} …` : "…";
  return (
    <svg viewBox={EQU_VIEW} style={FULL_SIZE}>
      <text x={40} y={30} fill={HUE.gold} fontSize="19" fontWeight="bold">{t.fregeTitle}</text>
      <rect x={60} y={ROW_Y - 8} width={GUESTS * STEP + 40} height={76} rx={14} fill={HUE.mat} stroke={HUE.matEdge} strokeWidth="2" />
      {guests}
      <g transform={`translate(${round(walked, 2)} ${ROW_Y + 96})`}>
        <circle cx={0} cy={-22} r={8} fill={HUE.skin} />
        <path d="M-10 0 L10 0 L7 -14 L-7 -14 Z" fill="#6B2F5A" />
        <text x={0} y={22} textAnchor="middle" fill={HUE.ink} fontSize="14" fontWeight="bold">{t.serverName}</text>
      </g>
      <text x={840} y={58} textAnchor="end" fill={HUE.muted} fontSize="15">{t.countLabel}</text>
      <text x={840} y={84} textAnchor="end" fill={HUE.ink} fontSize="19" fontWeight="bold">{countedNumbers}</text>
      <text x={440} y={312} textAnchor="middle" fill={HUE.teal} fontSize="18" fontWeight="bold" opacity={grow(frame, 92, 100)}>{t.pairLine}</text>
    </svg>
  );
}
