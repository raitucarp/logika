"use client";

import React from "react";
import { match } from "ts-pattern";
import type { SbnBerthState } from "./sbn-plan";
import { nameOf, type Elem } from "./sbn-math";
import { sbn } from "./SchroderLabs.styles";

export const SLOT = 58;

export const PAD = 14;

const BOAT_Y = 6;

export const BERTH_Y = 100;

export const H = 30;

const W = 46;

const FONT = 13;

export const slotX = (i: number) => PAD + i * SLOT + SLOT / 2;

const berthLook = (state: SbnBerthState, far: string) =>
  match(state)
    .with("taken", () => ({ stroke: far, fill: `color-mix(in srgb, ${far} 22%, var(--bg-surface))`, dash: "" }))
    .with("beyond", () => ({ stroke: far, fill: `color-mix(in srgb, ${far} 10%, var(--bg-surface))`, dash: "4 3" }))
    .with("crowded", () => ({
      stroke: "var(--accent-gold)",
      fill: "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))",
      dash: "",
    }))
    .otherwise(() => ({ stroke: "var(--accent-primary)", fill: "var(--bg-surface)", dash: "3 3" }));

export const SBN_CROSSING_STRIP = {
  trip: { y1: BOAT_Y + H, y2: BERTH_Y - 3, strokeWidth: "1.6", opacity: 0.85 },
  boatBox: { y: BOAT_Y, width: W, height: H, rx: H / 2, strokeWidth: "1.5" },
  boatLabel: { y: BOAT_Y + H / 2 + 5, textAnchor: "middle", fontSize: FONT, fontWeight: "bold", fill: "#fff" },
  emptyLabel: { y: BERTH_Y + H + 15, textAnchor: "middle", fontSize: 12, fill: "var(--accent-primary)" },
  berthBox: { y: BERTH_Y, width: W, height: H, rx: 6, strokeWidth: "1.8" },
  berthLabel: { y: BERTH_Y + H / 2 + 5, textAnchor: "middle", fontSize: FONT, fontWeight: "bold", fill: "var(--ink-primary)" },
  moreBerths: { y: BERTH_Y + H / 2 + 5, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: "var(--ink-muted)" },
  moreBoats: { y: BOAT_Y + H / 2 + 5, textAnchor: "middle", fontSize: 16, fontWeight: "bold", fill: "var(--ink-muted)" },
  beyondLabel: { y: BERTH_Y + H + 15, textAnchor: "middle", fontSize: 12, fill: "var(--ink-muted)" },
  beyondBox: { y: BERTH_Y, width: W, height: H, rx: 6, fill: "none", strokeWidth: "1.4", strokeDasharray: "4 3", opacity: 0.8 },
  beyondName: { y: BERTH_Y + H / 2 + 5, textAnchor: "middle", fontSize: FONT, fontWeight: "bold", fill: "var(--ink-muted)" },
} as const;

interface BeyondBerthProps {
  readonly j: number;
  readonly beyondX: (j: number) => number;
  readonly beyondMark: string;
  readonly far: string;
  readonly target: Elem;
}

/** A berth past the end of the drawn harbour. */
export function BeyondBerth({ j, beyondX, beyondMark, far, target }: BeyondBerthProps) {
  const beyondLabel =
    j === 0 ? (
      <text x={beyondX(j)} {...SBN_CROSSING_STRIP.beyondLabel}>
        {beyondMark}
      </text>
    ) : null;
  const beyondBoxX = beyondX(j) - W / 2;
  return (
    <g>
      <rect x={beyondBoxX} {...SBN_CROSSING_STRIP.beyondBox} stroke={far} />
      <text x={beyondX(j)} {...SBN_CROSSING_STRIP.beyondName}>
        {nameOf(target)}
      </text>
      {beyondLabel}
    </g>
  );
}

interface BerthMarkProps {
  readonly state: SbnBerthState;
  readonly far: string;
  readonly i: number;
  readonly emptyMark: string;
  readonly berth: Elem;
}

/** One berth of the far harbour: taken, empty or crowded. */
export function BerthMark({ state, far, i, emptyMark, berth }: BerthMarkProps) {
  const look = berthLook(state, far);
  const emptyLabel =
    state === "empty" ? (
      <text x={slotX(i)} {...SBN_CROSSING_STRIP.emptyLabel}>
        {emptyMark}
      </text>
    ) : null;
  const berthBoxX = slotX(i) - W / 2;
  return (
    <g>
      <rect x={berthBoxX} {...SBN_CROSSING_STRIP.berthBox} fill={look.fill} stroke={look.stroke} strokeDasharray={look.dash} />
      <text x={slotX(i)} {...SBN_CROSSING_STRIP.berthLabel}>
        {nameOf(berth)}
      </text>
      {emptyLabel}
    </g>
  );
}

interface BoatMarkProps {
  readonly onBoat: ((i: number) => void) | undefined;
  readonly i: number;
  readonly own: string;
  readonly boat: Elem;
}

/** One boat, a button while its berth can be changed. */
export function BoatMark({ onBoat, i, own, boat }: BoatMarkProps) {
  const boatClassName = onBoat ? sbn.boatHit() : sbn.boatStill();
  const clickBoat = onBoat ? () => onBoat(i) : undefined;
  const boatBoxX = slotX(i) - W / 2;
  return (
    <g className={boatClassName} onClick={clickBoat}>
      <rect x={boatBoxX} {...SBN_CROSSING_STRIP.boatBox} fill={own} stroke={own} />
      <text x={slotX(i)} {...SBN_CROSSING_STRIP.boatLabel}>
        {nameOf(boat)}
      </text>
    </g>
  );
}
