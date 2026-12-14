"use client";

import React from "react";
import { map, size } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { jInverse, jSeating, splitSteps } from "../labs/pal-math";
import { HUE, HullSvg, PAL_VIEW, exampleOf, type PalSceneProps, type SeatCell } from "./pal-scene-kit";

const BAR = { x: 70, y: 22, h: 30, gap: 40, w: 340 };
const ROW = { x: 110, y: 214, cell: 38 };

/** Babak 3: a seat is read back by halving until odd; then j = 2ⁿ3ᵐ seats rowers too, but leaves seats empty. */
export function SplitScene({ frame, t }: PalSceneProps) {
  const { askSeat, jSeats } = exampleOf(t);
  const { chain, odd, n, m, code } = splitSteps(askSeat);
  const slots = { seat: askSeat, n, m, odd, code, splits: size(chain) - 1 };
  const row = grow(frame, 66, 74);
  const { empty } = jSeating(jSeats);

  const cellOf = (seat: number): SeatCell => {
    const p = jInverse(seat);
    return p ? { clan: p.n, tone: "filled" } : { clan: null, tone: row > 0.5 ? "hole" : "empty" };
  };

  return (
    <svg viewBox={PAL_VIEW} style={{ width: "100%", height: "100%" }}>
      {map(chain, (v, i) => {
        const show = grow(frame, 6 + i * 10, 12 + i * 10);
        const w = Math.max(40, (v / askSeat) * BAR.w);
        const y = BAR.y + i * BAR.gap;
        const last = i === size(chain) - 1;
        return (
          <g key={i} opacity={show}>
            {i > 0 && <text x={BAR.x - 12} y={y + 20} textAnchor="end" fill={HUE.muted} fontSize="15">÷ 2</text>}
            <rect x={BAR.x} y={y} width={w} height={BAR.h} rx={BAR.h / 2} fill={last ? HUE.teal : HUE.hull} stroke={last ? HUE.teal : HUE.rim} strokeWidth="2" />
            <text x={BAR.x + 14} y={y + 21} fill={HUE.ink} fontSize="17" fontWeight="bold">{v}</text>
          </g>
        );
      })}
      <text x={470} y={48} fill={HUE.gold} fontSize="20" fontWeight="bold">{fill(t.splitTitle ?? "", slots)}</text>
      <text x={470} y={84} fill={HUE.ink} fontSize="18" opacity={grow(frame, 34, 40)}>{fill(t.clanLine ?? "", slots)}</text>
      <text x={470} y={114} fill={HUE.ink} fontSize="18" opacity={grow(frame, 42, 48)}>{fill(t.rowerLine ?? "", slots)}</text>
      <text x={470} y={152} fill={HUE.teal} fontSize="21" fontWeight="bold" opacity={grow(frame, 50, 56)}>{fill(t.splitStamp ?? "", slots)}</text>
      <g opacity={row}>
        <text x={ROW.x - 30} y={ROW.y - 14} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.jTitle}</text>
        <HullSvg {...ROW} seats={jSeats} cellOf={cellOf} />
      </g>
      <text x={ROW.x - 30} y={318} fill={HUE.warn} fontSize="16" fontWeight="bold" opacity={grow(frame, 82, 90)}>
        {fill(t.jEmptyLine ?? "", { list: empty.join(", ") })}
      </text>
    </svg>
  );
}
