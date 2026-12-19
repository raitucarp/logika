"use client";

import React from "react";
import { map, size } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { jInverse, jSeating, splitSteps } from "../labs/pal-math";
import { HUE, HullSvg, PAL_VIEW, exampleOf, type SeatCell } from "./pal-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const BAR = { x: 70, y: 22, h: 30, gap: 40, w: 340 };
const ROW = { x: 110, y: 214, cell: 38 };

const SPLIT_SCENE = {
  signText: { x: BAR.x - 12, textAnchor: "end", fill: HUE.muted, fontSize: "15" },
  bar: { x: BAR.x, height: BAR.h, rx: BAR.h / 2, strokeWidth: "2" },
  barText: { x: BAR.x + 14, fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
  titleText: { x: 470, y: 48, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  clanText: { x: 470, y: 84, fill: HUE.ink, fontSize: "18" },
  rowerText: { x: 470, y: 114, fill: HUE.ink, fontSize: "18" },
  stampText: { x: 470, y: 152, fill: HUE.teal, fontSize: "21", fontWeight: "bold" },
  jHeading: { x: ROW.x - 30, y: ROW.y - 14, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  emptyText: { x: ROW.x - 30, y: 318, fill: HUE.warn, fontSize: "16", fontWeight: "bold" },
} as const;

interface HalvingBarsProps {
  readonly frame: number;
  readonly chain: number[];
  readonly askSeat: number;
}

/** The seat number halved until it is odd. */
function HalvingBars({ frame, chain, askSeat }: HalvingBarsProps) {
  const halvingBars = map(chain, (v, i) => {
    const show = grow(frame, 6 + i * 10, 12 + i * 10);
    const w = Math.max(40, (v / askSeat) * BAR.w);
    const y = BAR.y + i * BAR.gap;
    const isLast = i === size(chain) - 1;
    const signTextY = y + 20;
    const halvingSign =
      i > 0 ? (
        <text {...SPLIT_SCENE.signText} y={signTextY}>
          ÷ 2
        </text>
      ) : null;
    const barFill = isLast ? HUE.teal : HUE.hull;
    const barStroke = isLast ? HUE.teal : HUE.rim;
    const barTextY = y + 21;
    return (
      <g key={i} opacity={show}>
        {halvingSign}
        <rect {...SPLIT_SCENE.bar} y={y} width={w} fill={barFill} stroke={barStroke} />
        <text {...SPLIT_SCENE.barText} y={barTextY}>
          {v}
        </text>
      </g>
    );
  });
  return <>{halvingBars}</>;
}

/** Babak 3: a seat is read back by halving until odd; then j = 2ⁿ3ᵐ seats rowers too, but leaves seats empty. */
export function SplitScene({ frame, t }: ActProps) {
  const { askSeat, jSeats } = exampleOf(t);
  const { chain, odd, n, m, code } = splitSteps(askSeat);
  const slots = { seat: askSeat, n, m, odd, code, splits: size(chain) - 1 };
  const row = grow(frame, 66, 74);
  const { empty } = jSeating(jSeats);

  const cellOf = (seat: number): SeatCell => {
    const p = jInverse(seat);
    const vacantTone = row > 0.5 ? "hole" : "empty";
    return p ? { clan: p.n, tone: "filled" } : { clan: null, tone: vacantTone };
  };

  const clanTextOpacity = grow(frame, 34, 40);
  const rowerTextOpacity = grow(frame, 42, 48);
  const stampTextOpacity = grow(frame, 50, 56);
  const emptyTextOpacity = grow(frame, 82, 90);
  return (
    <svg viewBox={PAL_VIEW} style={FULL_SIZE}>
      <HalvingBars frame={frame} chain={chain} askSeat={askSeat} />
      <text {...SPLIT_SCENE.titleText}>{fill(t.splitTitle ?? "", slots)}</text>
      <text {...SPLIT_SCENE.clanText} opacity={clanTextOpacity}>
        {fill(t.clanLine ?? "", slots)}
      </text>
      <text {...SPLIT_SCENE.rowerText} opacity={rowerTextOpacity}>
        {fill(t.rowerLine ?? "", slots)}
      </text>
      <text {...SPLIT_SCENE.stampText} opacity={stampTextOpacity}>
        {fill(t.splitStamp ?? "", slots)}
      </text>
      <g opacity={row}>
        <text {...SPLIT_SCENE.jHeading}>{t.jTitle}</text>
        <HullSvg {...ROW} seats={jSeats} cellOf={cellOf} />
      </g>
      <text {...SPLIT_SCENE.emptyText} opacity={emptyTextOpacity}>
        {fill(t.jEmptyLine ?? "", { list: empty.join(", ") })}
      </text>
    </svg>
  );
}
