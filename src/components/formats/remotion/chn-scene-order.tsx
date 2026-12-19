"use client";

import React from "react";
import { map, range } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit";
import { CHN_VIEW, HUE } from "./chn-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const STOPS = [150, 330, 520, 700];
const MACHINE_X = [240, 430];

interface RowProps {
  readonly y: number;
  readonly frame: number;
  readonly start: number;
  readonly title: string | undefined;
  readonly rules: [string | undefined, string | undefined];
  readonly colors: [string, string];
  readonly values: [string | undefined, string | undefined, string | undefined];
  readonly bowls: number;
  readonly bowlColor: string;
}

/** One line of two machines: the number rides from the input through both machines and is served as bowls. */
function OrderRow({ y, frame, start, title, rules, colors, values, bowls, bowlColor }: RowProps) {
  const local = frame - start;
  const pos = interpolate(local, [0, 14, 22, 36, 44, 58], [STOPS[0], MACHINE_X[0], MACHINE_X[0], MACHINE_X[1], MACHINE_X[1], STOPS[3] - 40], CLAMP);
  const shown = values[(local >= 18 ? 1 : 0) + (local >= 40 ? 1 : 0)];
  const machines = map(MACHINE_X, (mx, k) => (
    <g key={`m-${k}`}>
      <rect x={mx - 62} y={y - 28} width={124} height={56} rx="12" fill={HUE.lake} stroke={colors[k]} strokeWidth="2.5" />
      <text x={mx} y={y + 6} textAnchor="middle" fill={colors[k]} fontSize="18" fontWeight="bold">{rules[k]}</text>
    </g>
  ));
  const outputOpacity = local > 0 ? 1 : 0;
  const bowlsOut = map(range(bowls), (i) => (
    <ellipse key={`b-${i}`} cx={STOPS[3] + (i % 4) * 34} cy={y - 18 + Math.floor(i / 4) * 30} rx={14} ry={8} fill={bowlColor}
      opacity={grow(local, 60 + i * 2, 64 + i * 2)} />
  ));
  return (
    <g>
      <text x={40} y={y - 74} fill={HUE.gold} fontSize="16" fontWeight="bold">{title}</text>
      <line x1={STOPS[0]} y1={y} x2={STOPS[3] - 40} y2={y} stroke={HUE.muted} strokeWidth="3" strokeDasharray="8 6" />
      {machines}
      <g opacity={outputOpacity}>
        <circle cx={pos} cy={y - 46} r={20} fill={HUE.sago} />
        <text x={pos} y={y - 40} textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="bold">{shown}</text>
      </g>
      {bowlsOut}
    </g>
  );
}

/** Babak 2: the source's numbers. Successor then double gives 2(x + 1); double then successor gives 2x + 1. */
export function OrderScene({ frame, t }: ActProps) {
  const gf = Number(t.gfx ?? "8");
  const fg = Number(t.fgx ?? "7");
  const gfBowls = Number.isFinite(gf) ? gf : 0;
  const fgBowls = Number.isFinite(fg) ? fg : 0;
  return (
    <svg viewBox={CHN_VIEW} style={FULL_SIZE}>
      <OrderRow y={120} frame={frame} start={4} title={t.gfTitle} rules={[t.fRule, t.gRule]} colors={[HUE.f, HUE.g]}
        values={[t.x, t.fx, t.gfx]} bowls={gfBowls} bowlColor={HUE.gold} />
      <OrderRow y={260} frame={frame} start={20} title={t.fgTitle} rules={[t.gRule, t.fRule]} colors={[HUE.g, HUE.f]}
        values={[t.x, t.gx, t.fgx]} bowls={fgBowls} bowlColor={HUE.f} />
      <text x={440} y={322} textAnchor="middle" fill={HUE.ink} fontSize="16" opacity={grow(frame, 96, 106)}>{t.orderNote}</text>
    </svg>
  );
}
