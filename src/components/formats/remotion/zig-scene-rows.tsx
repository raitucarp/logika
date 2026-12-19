"use client";

import React from "react";
import { map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { FieldSvg, type PanLook } from "./zig-field";
import { HUE, RakeSvg, TrailSvg, ZIG_VIEW } from "./zig-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** The salt field: where it starts, how big its pans are and how many it has. */
const FIELD = { x: 70, y: 74, cell: 44, rows: 5, columns: 8 } as const;
const { x: FIELD_X, y: FIELD_Y, cell: CELL, rows: ROWS, columns: COLUMNS } = FIELD;
const FIELD_RIGHT = FIELD_X + COLUMNS * CELL;
const FIRST_ROW_MIDDLE = FIELD_Y + CELL / 2;

const COUNT_START = 6;
const FRAMES_PER_PAN = 6;
const SALT_FRAMES = 4;
/** The frame at which the count runs off the field's edge, and how fast it climbs from there. */
const RUN_OFF_FRAME = COUNT_START + COLUMNS * FRAMES_PER_PAN;
const RUN_OFF_SPEED = 1.6;
const NEVER_LINE_FRAMES = [66, 76] as const;
const NEVER_NOTE_FRAMES = [80, 90] as const;

const FIRST_ROW_TRAIL = map(range(COLUMNS), (m) => ({ n: 0, m }));
const EMPTY_PAN: PanLook = { salt: 0 };

const CENTERED_BOLD = { textAnchor: "middle", fill: HUE.warn, fontWeight: "bold" } as const;
const ROW_MARK = { x: FIELD_X - 34, ...CENTERED_BOLD, fontSize: "16" } as const;
const RUN_OFF = {
  line: { d: `M${FIELD_RIGHT + 10} ${FIRST_ROW_MIDDLE} H${FIELD_RIGHT + 56}`, stroke: HUE.warn, strokeWidth: "4" },
  head: {
    d: `M${FIELD_RIGHT + 56} ${FIRST_ROW_MIDDLE - 9} L${FIELD_RIGHT + 70} ${FIRST_ROW_MIDDLE} L${FIELD_RIGHT + 56} ${FIRST_ROW_MIDDLE + 9} Z`,
    fill: HUE.warn,
  },
  dots: { x: FIELD_RIGHT + 40, y: FIRST_ROW_MIDDLE - 14, ...CENTERED_BOLD, fontSize: "18" },
} as const;
const NOTES = {
  count: { x: 520, y: 150, fill: HUE.gold, fontSize: "22", fontWeight: "bold" },
  pair: { x: 520, y: 180, fill: HUE.ink, fontSize: "18" },
  never: { x: 520, y: 232, fill: HUE.warn, fontSize: "17", fontWeight: "bold" },
  neverNote: { x: 520, y: 262, fill: HUE.muted, fontSize: "16" },
} as const;

interface FrameProps {
  readonly frame: number;
}

/** A pan of row 0 whitens as the rake passes; every other row stays brine. */
const panLookAt = (frame: number) => (n: number, m: number): PanLook => {
  if (n !== 0) return EMPTY_PAN;
  const passFrame = COUNT_START + m * FRAMES_PER_PAN;
  const salt = grow(frame, passFrame, passFrame + SALT_FRAMES);
  const text = String(m);
  return { salt, text };
};

/** A cross beside every row the count never reaches. */
function UnreachedRowMarks({ frame }: FrameProps) {
  const opacity = grow(frame, ...NEVER_LINE_FRAMES);
  const rowMarks = map(range(1, ROWS), (n) => {
    const markY = FIELD_Y + n * CELL + CELL / 2 + 6;
    return <text key={n} {...ROW_MARK} y={markY} opacity={opacity}>✕</text>;
  });
  return <>{rowMarks}</>;
}

/** The pulsing arrow where row 0 runs off the edge. */
function RunOffArrow({ frame }: FrameProps) {
  const pulse = frame >= RUN_OFF_FRAME ? 0.55 + 0.45 * Math.sin(frame / 3) : 0;
  return (
    <g opacity={pulse}>
      <path {...RUN_OFF.line} />
      <path {...RUN_OFF.head} />
      <text {...RUN_OFF.dots}>…</text>
    </g>
  );
}

/** The running count beside the field, then why row 1 never gets a number. */
function CountNotes({ frame, t }: ActProps) {
  const reached = Math.min(COLUMNS, Math.floor(Math.max(0, (frame - COUNT_START) / FRAMES_PER_PAN)) + 1);
  const count = frame < RUN_OFF_FRAME ? Math.max(0, reached - 1) : COLUMNS + Math.floor((frame - RUN_OFF_FRAME) * RUN_OFF_SPEED);
  const neverOpacity = grow(frame, ...NEVER_LINE_FRAMES);
  const noteOpacity = grow(frame, ...NEVER_NOTE_FRAMES);
  return (
    <>
      <text {...NOTES.count}>{`${t.countPrefix ?? "#"} ${count}`}</text>
      <text {...NOTES.pair}>{`⟨0, ${count}⟩`}</text>
      <text {...NOTES.never} opacity={neverOpacity}>{t.neverLine}</text>
      <text {...NOTES.neverNote} opacity={noteOpacity}>{t.neverNote}</text>
    </>
  );
}

/** Babak 1: Mas Hasan's way, row by row. Row 0 fills up and runs off the edge; the count climbs forever, row 1 never gets a number. */
export function RowsScene({ frame, t }: ActProps) {
  const pansPassed = Math.max(0, (frame - COUNT_START) / FRAMES_PER_PAN);
  const trailLegs = Math.min(COLUMNS - 1, pansPassed);
  const rakeX = FIELD_X + Math.min(COLUMNS - 0.5, pansPassed) * CELL + CELL / 2;
  const rakeY = FIRST_ROW_MIDDLE + 6;
  const panLook = panLookAt(frame);
  return (
    <svg viewBox={ZIG_VIEW} style={FULL_SIZE}>
      <FieldSvg {...FIELD} title={t.hasanTitle} look={panLook} />
      <TrailSvg x={FIELD_X} y={FIELD_Y} cell={CELL} points={FIRST_ROW_TRAIL} p={trailLegs} />
      <RakeSvg x={rakeX} y={rakeY} />
      <RunOffArrow frame={frame} />
      <CountNotes frame={frame} t={t} />
      <UnreachedRowMarks frame={frame} />
    </svg>
  );
}
