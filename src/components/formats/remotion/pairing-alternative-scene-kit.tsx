"use client";

import React from "react";
import { constant, isNaN, map, range, round, toNumber, trim } from "lodash-es";
import { match } from "ts-pattern";
import { clanHue, clanShape, markPath } from "../labs/pairing-alternative-clans";
import type { StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

export const PAIRING_ALTERNATIVE_VIEW = "0 0 880 330";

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

const number = (raw: string | undefined, fallback: number) => {
  const parsedNumber = toNumber(trim(raw ?? ""));
  return raw === undefined || isNaN(parsedNumber) ? fallback : parsedNumber;
};

/** The running example from the stage labels: seats shown, the seat read back, and the seats of the j row. */
export function exampleOf(labels: StageLabels) {
  return {
    seats: number(labels.seats, 16),
    askSeat: number(labels.askSeat, 52),
    powerSeats: number(labels.jSeats, 18),
  };
}

const MARK_SVG_EMBLEM = { fillRule: "evenodd", stroke: "rgba(0,0,0,0.5)", strokeWidth: "1.2" } as const;

interface MarkSvgProps {
  readonly x: number;
  readonly y: number;
  readonly clan: number;
  readonly radius?: number;
}

/** A clan's mark (shape + colour) centred on (x, y). */
export function MarkSvg({ x, y, clan, radius = 9 }: MarkSvgProps) {
  const emblemTransform = `translate(${round(x, 2)} ${round(y, 2)})`;
  return (
    <Drawing.Path
      d={markPath(clanShape(clan), radius)}
      transform={emblemTransform}
      fill={clanHue(clan)}
      {...MARK_SVG_EMBLEM}
    />
  );
}

export type SeatTone = "empty" | "next" | "filled" | "current" | "hole";

export interface SeatCell {
  /** The clan of the rower sitting there, or null. */
  readonly clan: number | null;
  readonly tone: SeatTone;
}

const seatFill = (tone: SeatTone) =>
  match(tone)
    .with("filled", constant("#F6EFE0"))
    .with("current", constant("#CFE6DF"))
    .with("next", constant("#ECD3A3"))
    .with("hole", constant("#F6C9BD"))
    .otherwise(constant(HUE.seat));

interface HullSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly seats: number;
  readonly cellOf: (seat: number) => SeatCell;
  readonly bowLabel?: string;
}

const HULL_SVG = {
  bowText: { fill: HUE.muted, fontSize: "13" },
  seatMark: { radius: 8 },
  seatBox: { rx: "5", strokeWidth: "2" },
  seatText: { textAnchor: "middle", fill: HUE.dark, fontSize: "13", fontWeight: "bold" },
  hull: { fill: HUE.hull, stroke: HUE.rim, strokeWidth: "3" },
} as const;

/** The jalur from above: a long hull, its numbered seats from the bow, and each seated rower's clan mark. */
export function HullSvg({ x, y, cell, seats, cellOf, bowLabel }: HullSvgProps) {
  const width = seats * cell;
  const height = cell + 22;
  const bowText = { x: x - 30, y: y - 8 };
  const bowCaption = bowLabel ? (
    <Drawing.Text {...bowText} {...HULL_SVG.bowText}>
      {bowLabel}
    </Drawing.Text>
  ) : null;
  const renderSeatCell = (seat: number) => {
    const otherCell = cellOf(seat);
    const centerX = x + (seat - 1) * cell;
    const seatStroke = otherCell.tone === "next" ? HUE.gold : HUE.edge;
    const seatDash = otherCell.tone === "next" ? "4 3" : undefined;
    const seatMark = { x: centerX + cell / 2, y: y + 11 + cell * 0.68 };
    const clanMark =
      otherCell.clan !== null ? <MarkSvg {...seatMark} clan={otherCell.clan} {...HULL_SVG.seatMark} /> : null;
    const seatBox = { x: centerX + 2, y: y + 11, width: cell - 4, height: cell };
    const seatText = { x: centerX + cell / 2, y: y + 27 };
    return (
      <Drawing.Group key={seat}>
        <Drawing.Rectangle
          {...seatBox}
          {...HULL_SVG.seatBox}
          fill={seatFill(otherCell.tone)}
          stroke={seatStroke}
          strokeDasharray={seatDash}
        />
        <Drawing.Text {...seatText} {...HULL_SVG.seatText}>
          {seat}
        </Drawing.Text>
        {clanMark}
      </Drawing.Group>
    );
  };
  const seatCells = map(range(1, seats + 1), renderSeatCell);
  const hullPath = `M${x - 34} ${y + height / 2} Q${x} ${y - 6} ${x + 20} ${y} H${x + width - 20} Q${x + width} ${y - 6} ${x + width + 26} ${y + height / 2} Q${x + width} ${y + height + 6} ${x + width - 20} ${y + height} H${x + 20} Q${x} ${y + height + 6} ${x - 34} ${y + height / 2} Z`;
  return (
    <Drawing.Group>
      <Drawing.Path d={hullPath} {...HULL_SVG.hull} />
      {bowCaption}
      {seatCells}
    </Drawing.Group>
  );
}
