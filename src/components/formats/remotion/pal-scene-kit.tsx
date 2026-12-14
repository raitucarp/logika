"use client";

import React from "react";
import { map, range, round, toNumber, trim } from "lodash-es";
import { match } from "ts-pattern";
import { clanHue, clanShape, markPath } from "../labs/pal-clans";

export interface PalSceneProps {
  frame: number;
  t: Record<string, string>;
}

export const PAL_VIEW = "0 0 880 330";

export const HUE = {
  river: "#2F5D50",
  hull: "#7A4E2D",
  rim: "#C0392B",
  seat: "#D9B98C",
  edge: "#A87A4F",
  ink: "#F6F0E4",
  dark: "#3B2414",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  muted: "rgba(246,240,228,0.5)",
};

const num = (raw: string | undefined, fallback: number) => {
  const v = toNumber(trim(raw ?? ""));
  return raw === undefined || Number.isNaN(v) ? fallback : v;
};

/** The running example from the stage labels: seats shown, the seat read back, and the seats of the j row. */
export function exampleOf(t: Record<string, string>) {
  return { seats: num(t.seats, 16), askSeat: num(t.askSeat, 52), jSeats: num(t.jSeats, 18) };
}

/** A clan's mark (shape + colour) centred on (x, y). */
export function MarkSvg({ x, y, n, r = 9 }: { x: number; y: number; n: number; r?: number }) {
  return <path d={markPath(clanShape(n), r)} transform={`translate(${round(x, 2)} ${round(y, 2)})`} fill={clanHue(n)} fillRule="evenodd" stroke="rgba(0,0,0,0.5)" strokeWidth="1.2" />;
}

export type SeatTone = "empty" | "next" | "filled" | "current" | "hole";

export interface SeatCell {
  /** The clan of the rower sitting there, or null. */
  clan: number | null;
  tone: SeatTone;
}

const seatFill = (tone: SeatTone) =>
  match(tone)
    .with("filled", () => "#F6EFE0")
    .with("current", () => "#CFE6DF")
    .with("next", () => "#ECD3A3")
    .with("hole", () => "#F6C9BD")
    .otherwise(() => HUE.seat);

interface HullSvgProps {
  x: number;
  y: number;
  cell: number;
  seats: number;
  cellOf: (seat: number) => SeatCell;
  bowLabel?: string;
}

/** The jalur from above: a long hull, its numbered seats from the bow, and each seated rower's clan mark. */
export function HullSvg({ x, y, cell, seats, cellOf, bowLabel }: HullSvgProps) {
  const w = seats * cell;
  const h = cell + 22;
  return (
    <g>
      <path d={`M${x - 34} ${y + h / 2} Q${x} ${y - 6} ${x + 20} ${y} H${x + w - 20} Q${x + w} ${y - 6} ${x + w + 26} ${y + h / 2} Q${x + w} ${y + h + 6} ${x + w - 20} ${y + h} H${x + 20} Q${x} ${y + h + 6} ${x - 34} ${y + h / 2} Z`} fill={HUE.hull} stroke={HUE.rim} strokeWidth="3" />
      {bowLabel && <text x={x - 30} y={y - 8} fill={HUE.muted} fontSize="13">{bowLabel}</text>}
      {map(range(1, seats + 1), (seat) => {
        const c = cellOf(seat);
        const cx = x + (seat - 1) * cell;
        return (
          <g key={seat}>
            <rect x={cx + 2} y={y + 11} width={cell - 4} height={cell} rx="5" fill={seatFill(c.tone)} stroke={c.tone === "next" ? HUE.gold : HUE.edge} strokeWidth="2" strokeDasharray={c.tone === "next" ? "4 3" : undefined} />
            <text x={cx + cell / 2} y={y + 27} textAnchor="middle" fill={HUE.dark} fontSize="13" fontWeight="bold">{seat}</text>
            {c.clan !== null && <MarkSvg x={cx + cell / 2} y={y + 11 + cell * 0.68} n={c.clan} r={8} />}
          </g>
        );
      })}
    </g>
  );
}
