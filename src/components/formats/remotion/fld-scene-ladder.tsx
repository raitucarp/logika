"use client";

import React from "react";
import { clamp, floor, map } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "@/components/formats/labs/inv-math";
import { TWO, nextUp, sq, sub, writeBig } from "@/components/formats/labs/fld-sqrt";
import { SQRT_LADDER } from "@/components/assembly3d/sculpt-sandeq-example";
import { FLD_VIEW, HUE, Line, type FldSceneProps } from "./fld-scene-kit";

const MAST_X = 210;
const RUNG_Y = (k: number) => 292 - k * 44;
const TOP_Y = 30;
const RIGHT_X = 470;
/** Frame at which rung k appears. */
const RUNG_AT = (k: number) => 8 + k * 14;

/**
 * Babak 3: the cut for √2 has no top. A rope ladder climbs the sandeq's mast towards a mark that is not a fraction:
 * each rung is a member p of {p : p < 0 or p² < 2}, and the source's step q = (2p + 2)/(p + 2) always gives the
 * next rung, larger and still with q² < 2 (2 − p² shrinks: 1, 2/9, 1/25, 2/289, …), so no rung is the highest.
 */
export function LadderScene({ frame, t }: FldSceneProps) {
  const shown = clamp(floor((frame - 8) / 14) + 1, 0, SQRT_LADDER.length);
  const current = SQRT_LADDER[clamp(shown - 1, 0, SQRT_LADDER.length - 2)];
  const q = nextUp(current);
  const slots = { p: writeBig(current), q: writeBig(q), qq: writeBig(sq(q)) };
  return (
    <svg viewBox={FLD_VIEW} style={{ width: "100%", height: "100%" }}>
      <g opacity={grow(frame, 0, 6)}>
        <line x1={MAST_X} y1={318} x2={MAST_X} y2={TOP_Y + 18} stroke={HUE.sand} strokeWidth="5" strokeLinecap="round" />
        <line x1={MAST_X} y1={TOP_Y + 14} x2={MAST_X} y2={TOP_Y - 6} stroke={HUE.gold} strokeWidth="3" strokeDasharray="4 4" />
        <circle cx={MAST_X} cy={TOP_Y - 8} r={6} fill="none" stroke={HUE.gold} strokeWidth="2.5" />
        <Line x={MAST_X + 18} y={TOP_Y - 2} text={t.sqrtTop ?? ""} color={HUE.gold} size={16} anchor="start" />
      </g>
      {map(SQRT_LADDER, (p, k) => {
        const s = grow(frame, RUNG_AT(k), RUNG_AT(k) + 8);
        if (s <= 0) return null;
        const y = RUNG_Y(k);
        return (
          <g key={k} opacity={s}>
            <line x1={MAST_X - 44} y1={y} x2={MAST_X + 44} y2={y} stroke={HUE.sea} strokeWidth="4" strokeLinecap="round" />
            <Line x={MAST_X - 56} y={y + 6} text={writeBig(p)} color={HUE.ink} size={16} anchor="end" />
            <Line x={MAST_X + 56} y={y + 6} text={fill(t.gapRow ?? "", { gap: writeBig(sub(TWO, sq(p))) })} color={HUE.muted} size={15} anchor="start" />
          </g>
        );
      })}
      <g opacity={grow(frame, 10, 18)}>
        <Line x={RIGHT_X} y={70} text={t.setLine ?? ""} color={HUE.sea} size={17} anchor="start" />
        <Line x={RIGHT_X} y={112} text={t.qLine ?? ""} color={HUE.gold} size={17} anchor="start" />
        <Line x={RIGHT_X} y={156} text={fill(t.stepLine ?? "", slots)} color={HUE.ink} size={17} anchor="start" />
        <Line x={RIGHT_X} y={188} text={fill(t.checkLine ?? "", slots)} color={HUE.ok} size={16} anchor="start" />
      </g>
      <Line x={RIGHT_X} y={262} text={t.noTop ?? ""} color={HUE.sand} size={17} anchor="start" opacity={grow(frame, 90, 100)} />
    </svg>
  );
}
