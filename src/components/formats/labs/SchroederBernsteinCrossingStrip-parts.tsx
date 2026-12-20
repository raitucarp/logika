"use client";

import { nameOf } from "./schroeder-bernstein-math";
import { schroederBernstein } from "./SchroderLabs.styles";
import { berthLook, BOAT_Y, BOX_WIDTH, FONT } from "./schroeder-bernstein-crossing-strip-helpers";
import type { BerthMarkProps, BeyondBerthProps, BoatMarkProps } from "./schroeder-bernstein-crossing-strip-types";

export const SLOT = 58;

export const PAD = 14;

export const BERTH_Y = 100;

export const BOX_HEIGHT = 30;

export const slotX = (index: number) => PAD + index * SLOT + SLOT / 2;

export const SCHROEDER_BERNSTEIN_CROSSING_STRIP = {
  trip: { y1: BOAT_Y + BOX_HEIGHT, y2: BERTH_Y - 3, strokeWidth: "1.6", opacity: 0.85 },
  boatBox: { y: BOAT_Y, width: BOX_WIDTH, height: BOX_HEIGHT, rx: BOX_HEIGHT / 2, strokeWidth: "1.5" },
  boatLabel: { y: BOAT_Y + BOX_HEIGHT / 2 + 5, textAnchor: "middle", fontSize: FONT, fontWeight: "bold", fill: "#fff" },
  emptyLabel: { y: BERTH_Y + BOX_HEIGHT + 15, textAnchor: "middle", fontSize: 12, fill: "var(--accent-primary)" },
  berthBox: { y: BERTH_Y, width: BOX_WIDTH, height: BOX_HEIGHT, rx: 6, strokeWidth: "1.8" },
  berthLabel: {
    y: BERTH_Y + BOX_HEIGHT / 2 + 5,
    textAnchor: "middle",
    fontSize: FONT,
    fontWeight: "bold",
    fill: "var(--ink-primary)",
  },
  moreBerths: {
    y: BERTH_Y + BOX_HEIGHT / 2 + 5,
    textAnchor: "middle",
    fontSize: 16,
    fontWeight: "bold",
    fill: "var(--ink-muted)",
  },
  moreBoats: {
    y: BOAT_Y + BOX_HEIGHT / 2 + 5,
    textAnchor: "middle",
    fontSize: 16,
    fontWeight: "bold",
    fill: "var(--ink-muted)",
  },
  beyondLabel: { y: BERTH_Y + BOX_HEIGHT + 15, textAnchor: "middle", fontSize: 12, fill: "var(--ink-muted)" },
  beyondBox: {
    y: BERTH_Y,
    width: BOX_WIDTH,
    height: BOX_HEIGHT,
    rx: 6,
    fill: "none",
    strokeWidth: "1.4",
    strokeDasharray: "4 3",
    opacity: 0.8,
  },
  beyondName: {
    y: BERTH_Y + BOX_HEIGHT / 2 + 5,
    textAnchor: "middle",
    fontSize: FONT,
    fontWeight: "bold",
    fill: "var(--ink-muted)",
  },
} as const;

/** A berth past the end of the drawn harbour. */
export function BeyondBerth({ beyondIndex, beyondX, beyondMark, far, target }: BeyondBerthProps) {
  const beyondLabel =
    beyondIndex === 0 ? (
      <text x={beyondX(beyondIndex)} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.beyondLabel}>
        {beyondMark}
      </text>
    ) : null;
  const beyondBoxX = beyondX(beyondIndex) - BOX_WIDTH / 2;
  return (
    <g>
      <rect x={beyondBoxX} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.beyondBox} stroke={far} />
      <text x={beyondX(beyondIndex)} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.beyondName}>
        {nameOf(target)}
      </text>
      {beyondLabel}
    </g>
  );
}

/** One berth of the far harbour: taken, empty or crowded. */
export function BerthMark({ state, far, berthIndex, emptyMark, berth }: BerthMarkProps) {
  const look = berthLook(state, far);
  const emptyLabel =
    state === "empty" ? (
      <text x={slotX(berthIndex)} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.emptyLabel}>
        {emptyMark}
      </text>
    ) : null;
  const berthBoxX = slotX(berthIndex) - BOX_WIDTH / 2;
  return (
    <g>
      <rect
        x={berthBoxX}
        {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.berthBox}
        fill={look.fill}
        stroke={look.stroke}
        strokeDasharray={look.dash}
      />
      <text x={slotX(berthIndex)} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.berthLabel}>
        {nameOf(berth)}
      </text>
      {emptyLabel}
    </g>
  );
}

/** One boat, a button while its berth can be changed. */
export function BoatMark({ onBoat, boatIndex, own, boat }: BoatMarkProps) {
  const boatClassName = onBoat ? schroederBernstein.boatHit() : schroederBernstein.boatStill();
  const clickBoat = onBoat ? () => onBoat(boatIndex) : undefined;
  const boatBoxX = slotX(boatIndex) - BOX_WIDTH / 2;
  return (
    <g className={boatClassName} onClick={clickBoat}>
      <rect x={boatBoxX} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.boatBox} fill={own} stroke={own} />
      <text x={slotX(boatIndex)} {...SCHROEDER_BERNSTEIN_CROSSING_STRIP.boatLabel}>
        {nameOf(boat)}
      </text>
    </g>
  );
}
