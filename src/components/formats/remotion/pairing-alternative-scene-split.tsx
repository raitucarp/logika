"use client";

import React from "react";
import { map, size, join } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { injectiveInverse, injectiveSeating, splitSteps } from "../labs/pairing-alternative-math";
import { HUE, HullSvg, PAIRING_ALTERNATIVE_VIEW, exampleOf, type SeatCell } from "./pairing-alternative-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const BAR = { x: 70, y: 22, height: 30, gap: 40, width: 340 };
const ROW = { x: 110, y: 214, cell: 38 };

const SPLIT_SCENE = {
  signText: { x: BAR.x - 12, textAnchor: "end", fill: HUE.muted, fontSize: "15" },
  bar: { x: BAR.x, height: BAR.height, rx: BAR.height / 2, strokeWidth: "2" },
  barText: { x: BAR.x + 14, fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
  titleText: { x: 470, y: 48, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  clanText: { x: 470, y: 84, fill: HUE.ink, fontSize: "18" },
  rowerText: { x: 470, y: 114, fill: HUE.ink, fontSize: "18" },
  stampText: { x: 470, y: 152, fill: HUE.teal, fontSize: "21", fontWeight: "bold" },
  powerHeading: { x: ROW.x - 30, y: ROW.y - 14, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  emptyText: { x: ROW.x - 30, y: 318, fill: HUE.warn, fontSize: "16", fontWeight: "bold" },
} as const;

interface HalvingBarsProps {
  readonly frame: number;
  readonly chain: number[];
  readonly askSeat: number;
}

/** The seat number halved until it is odd. */
function HalvingBars({ frame, chain, askSeat }: HalvingBarsProps) {
  const renderHalvingBar = (seatNumber: number, index: number) => {
    const show = grow(frame, 6 + index * 10, 12 + index * 10);
    const barWidth = Math.max(40, (seatNumber / askSeat) * BAR.width);
    const y = BAR.y + index * BAR.gap;
    const isLast = index === size(chain) - 1;
    const signTextY = y + 20;
    const halvingSign =
      index > 0 ? (
        <text {...SPLIT_SCENE.signText} y={signTextY}>
          ÷ 2
        </text>
      ) : null;
    const barFill = isLast ? HUE.teal : HUE.hull;
    const barStroke = isLast ? HUE.teal : HUE.rim;
    const barTextY = y + 21;
    return (
      <g key={index} opacity={show}>
        {halvingSign}
        <rect {...SPLIT_SCENE.bar} y={y} width={barWidth} fill={barFill} stroke={barStroke} />
        <text {...SPLIT_SCENE.barText} y={barTextY}>
          {seatNumber}
        </text>
      </g>
    );
  };
  const halvingBars = map(chain, renderHalvingBar);
  return <>{halvingBars}</>;
}

/** Babak 3: a seat is read back by halving until odd; then j = 2ⁿ3ᵐ seats rowers too, but leaves seats empty. */
export function SplitScene({ frame, labels }: ActionProps) {
  const { askSeat, powerSeats } = exampleOf(labels);
  const { chain, odd, first, second, code } = splitSteps(askSeat);
  const slots = { seat: askSeat, n: first, m: second, odd, code, splits: size(chain) - 1 };
  const row = grow(frame, 66, 74);
  const { empty } = injectiveSeating(powerSeats);

  const cellOf = (seat: number): SeatCell => {
    const seatedRower = injectiveInverse(seat);
    const vacantTone = row > 0.5 ? "hole" : "empty";
    return seatedRower ? { clan: seatedRower.first, tone: "filled" } : { clan: null, tone: vacantTone };
  };

  const clanTextOpacity = grow(frame, 34, 40);
  const rowerTextOpacity = grow(frame, 42, 48);
  const stampTextOpacity = grow(frame, 50, 56);
  const emptyTextOpacity = grow(frame, 82, 90);
  return (
    <Drawing.Canvas viewBox={PAIRING_ALTERNATIVE_VIEW} style={FULL_SIZE}>
      <HalvingBars frame={frame} chain={chain} askSeat={askSeat} />
      <Drawing.Text {...SPLIT_SCENE.titleText}>{fill(labels.splitTitle ?? "", slots)}</Drawing.Text>
      <Drawing.Text {...SPLIT_SCENE.clanText} opacity={clanTextOpacity}>
        {fill(labels.clanLine ?? "", slots)}
      </Drawing.Text>
      <Drawing.Text {...SPLIT_SCENE.rowerText} opacity={rowerTextOpacity}>
        {fill(labels.rowerLine ?? "", slots)}
      </Drawing.Text>
      <Drawing.Text {...SPLIT_SCENE.stampText} opacity={stampTextOpacity}>
        {fill(labels.splitStamp ?? "", slots)}
      </Drawing.Text>
      <Drawing.Group opacity={row}>
        <Drawing.Text {...SPLIT_SCENE.powerHeading}>{labels.jTitle}</Drawing.Text>
        <HullSvg {...ROW} seats={powerSeats} cellOf={cellOf} />
      </Drawing.Group>
      <Drawing.Text {...SPLIT_SCENE.emptyText} opacity={emptyTextOpacity}>
        {fill(labels.jEmptyLine ?? "", { list: join(empty, ", ") })}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
