"use client";

import React, { useId } from "react";
import { filter, map } from "lodash-es";
import { match } from "ts-pattern";
import type { SbnBerthState, SbnCrossingView } from "./sbn-plan";
import { nameOf } from "./sbn-math";
import { sbn } from "./SchroderLabs.styles";

interface SbnCrossingStripProps {
  readonly view: SbnCrossingView;
  /** Whose boats cross: their colour, and the far harbour's colour. */
  readonly side: "ternate" | "tidore";
  readonly caption: React.ReactNode;
  readonly isEndless: boolean;
  readonly moreMark: string;
  readonly emptyMark: string;
  readonly beyondMark: string;
  /** Small fleets: clicking boat i moves it to the next berth. */
  readonly onBoat?: (i: number) => void;
}

const SLOT = 58;
const PAD = 14;
const BOAT_Y = 6;
const BERTH_Y = 100;
const H = 30;
const W = 46;
const FONT = 13;
const TONE = { ternate: "var(--accent-primary)", tidore: "var(--accent-secondary)" };

const slotX = (i: number) => PAD + i * SLOT + SLOT / 2;

const berthLook = (state: SbnBerthState, far: string) =>
  match(state)
    .with("taken", () => ({ stroke: far, fill: `color-mix(in srgb, ${far} 22%, var(--bg-surface))`, dash: "" }))
    .with("beyond", () => ({ stroke: far, fill: `color-mix(in srgb, ${far} 10%, var(--bg-surface))`, dash: "4 3" }))
    .with("crowded", () => ({ stroke: "var(--accent-gold)", fill: "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))", dash: "" }))
    .otherwise(() => ({ stroke: "var(--accent-primary)", fill: "var(--bg-surface)", dash: "3 3" }));

/** One crossing drawn as two harbour rows: the boats on top, the far harbour's berths below, an arrow from each boat to its berth. */
export function SbnCrossingStrip({ view, side, caption, isEndless, moreMark, emptyMark, beyondMark, onBoat }: SbnCrossingStripProps) {
  const arrowId = useId();
  const own = TONE[side];
  const far = TONE[side === "ternate" ? "tidore" : "ternate"];
  const n = Math.max(view.trips.length, view.berths.length);
  const beyond = filter(view.trips, ({ slot }) => slot < 0);
  const beyondX = (j: number) => slotX(n + (isEndless ? 1 : 0) + j);
  const width = PAD * 2 + (n + (isEndless ? 1 : 0) + beyond.length) * SLOT;
  const height = BERTH_Y + H + 22;

  const tripLines = map(view.trips, (t, i) => {
    const toX = t.slot >= 0 ? slotX(t.slot) : beyondX(beyond.indexOf(t));
    const tripDash = t.slot >= 0 ? "" : "4 3";
    return <line key={`a${i}`} x1={slotX(i)} y1={BOAT_Y + H} x2={toX} y2={BERTH_Y - 3} stroke={own} strokeWidth="1.6" strokeDasharray={tripDash} markerEnd={`url(#${arrowId})`} opacity={0.85} />;
  });
  const boatMarks = map(view.trips, ({ boat }, i) => {
    const boatClassName = onBoat ? sbn.boatHit() : sbn.boatStill();
    const clickBoat = onBoat ? () => onBoat(i) : undefined;
    return (
      <g key={`b${i}`} className={boatClassName} onClick={clickBoat}>
        <rect x={slotX(i) - W / 2} y={BOAT_Y} width={W} height={H} rx={H / 2} fill={own} stroke={own} strokeWidth="1.5" />
        <text x={slotX(i)} y={BOAT_Y + H / 2 + 5} textAnchor="middle" fontSize={FONT} fontWeight="bold" fill="#fff">{nameOf(boat)}</text>
      </g>
    );
  });
  const berthMarks = map(view.berths, ({ state, berth }, i) => {
    const look = berthLook(state, far);
    const emptyLabel = state === "empty" ? <text x={slotX(i)} y={BERTH_Y + H + 15} textAnchor="middle" fontSize={12} fill="var(--accent-primary)">{emptyMark}</text> : null;
    return (
      <g key={`c${i}`}>
        <rect x={slotX(i) - W / 2} y={BERTH_Y} width={W} height={H} rx={6} fill={look.fill} stroke={look.stroke} strokeWidth="1.8" strokeDasharray={look.dash} />
        <text x={slotX(i)} y={BERTH_Y + H / 2 + 5} textAnchor="middle" fontSize={FONT} fontWeight="bold" fill="var(--ink-primary)">{nameOf(berth)}</text>
        {emptyLabel}
      </g>
    );
  });
  const berthDots = isEndless ? <text x={slotX(n)} y={BERTH_Y + H / 2 + 5} textAnchor="middle" fontSize={16} fontWeight="bold" fill="var(--ink-muted)">{moreMark}</text> : null;
  const boatDots = isEndless ? <text x={slotX(n)} y={BOAT_Y + H / 2 + 5} textAnchor="middle" fontSize={16} fontWeight="bold" fill="var(--ink-muted)">{moreMark}</text> : null;
  const beyondBerths = map(beyond, ({ target }, j) => {
    const beyondLabel = j === 0 ? <text x={beyondX(j)} y={BERTH_Y + H + 15} textAnchor="middle" fontSize={12} fill="var(--ink-muted)">{beyondMark}</text> : null;
    return (
      <g key={`d${j}`}>
        <rect x={beyondX(j) - W / 2} y={BERTH_Y} width={W} height={H} rx={6} fill="none" stroke={far} strokeWidth="1.4" strokeDasharray="4 3" opacity={0.8} />
        <text x={beyondX(j)} y={BERTH_Y + H / 2 + 5} textAnchor="middle" fontSize={FONT} fontWeight="bold" fill="var(--ink-muted)">{nameOf(target)}</text>
        {beyondLabel}
      </g>
    );
  });
  return (
    <div className={sbn.strait()}>
      <div className={sbn.stripHead({ side })}>{caption}</div>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img">
        <defs>
          <marker id={arrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={own} />
          </marker>
        </defs>
        {tripLines}
        {boatMarks}
        {berthMarks}
        {berthDots}
        {boatDots}
        {beyondBerths}
      </svg>
    </div>
  );
}
