"use client";

import React from "react";
import { map, range } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { CHN_VIEW, HUE } from "./chn-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const STOPS = [150, 330, 520, 700];
const MACHINE_X = [240, 430];

interface RowProps {
  readonly y: number;
  readonly frame: number;
  readonly start: number;
  readonly title: string | undefined;
  readonly rules: readonly [string | undefined, string | undefined];
  readonly colors: readonly [string, string];
  readonly values: readonly [string | undefined, string | undefined, string | undefined];
  readonly bowls: number;
  readonly bowlColor: string;
}

const ORDER_ROW = {
  machineBox: { width: 124, height: 56, rx: "12", fill: HUE.lake, strokeWidth: "2.5" },
  machineText: { textAnchor: "middle", fontSize: "18", fontWeight: "bold" },
  bowl: { rx: 14, ry: 8 },
  titleText: { x: 40, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  track: { x1: STOPS[0], x2: STOPS[3] - 40, stroke: HUE.muted, strokeWidth: "3", strokeDasharray: "8 6" },
  numberDisc: { r: 20, fill: HUE.sago },
  numberText: { textAnchor: "middle", fill: "#0f172a", fontSize: "18", fontWeight: "bold" },
} as const;

/** One line of two machines: the number rides from the input through both machines and is served as bowls. */
function OrderRow({ y, frame, start, title, rules, colors, values, bowls, bowlColor }: RowProps) {
  const local = frame - start;
  const pos = interpolate(
    local,
    [0, 14, 22, 36, 44, 58],
    [STOPS[0], MACHINE_X[0], MACHINE_X[0], MACHINE_X[1], MACHINE_X[1], STOPS[3] - 40],
    CLAMP,
  );
  const shown = values[(local >= 18 ? 1 : 0) + (local >= 40 ? 1 : 0)];
  const machines = map(MACHINE_X, (mx, k) => {
    const machineKey = `m-${k}`;
    const machineBox = { x: mx - 62, y: y - 28 };
    const machineTextY = y + 6;
    return (
      <g key={machineKey}>
        <rect {...machineBox} {...ORDER_ROW.machineBox} stroke={colors[k]} />
        <text x={mx} y={machineTextY} {...ORDER_ROW.machineText} fill={colors[k]}>
          {rules[k]}
        </text>
      </g>
    );
  });
  const outputOpacity = local > 0 ? 1 : 0;
  const bowlsOut = map(range(bowls), (i) => {
    const bowlKey = `b-${i}`;
    const bowl = { cx: STOPS[3] + (i % 4) * 34, cy: y - 18 + Math.floor(i / 4) * 30, opacity: grow(local, 60 + i * 2, 64 + i * 2) };
    return <ellipse key={bowlKey} {...bowl} {...ORDER_ROW.bowl} fill={bowlColor} />;
  });
  const titleTextY = y - 74;
  const numberDiscCy = y - 46;
  const numberTextY = y - 40;
  return (
    <g>
      <text {...ORDER_ROW.titleText} y={titleTextY}>
        {title}
      </text>
      <line {...ORDER_ROW.track} y1={y} y2={y} />
      {machines}
      <g opacity={outputOpacity}>
        <circle cx={pos} cy={numberDiscCy} {...ORDER_ROW.numberDisc} />
        <text x={pos} y={numberTextY} {...ORDER_ROW.numberText}>
          {shown}
        </text>
      </g>
      {bowlsOut}
    </g>
  );
}

const ORDER_SCENE = {
  gfRow: { y: 120, start: 4, colors: [HUE.f, HUE.g], bowlColor: HUE.gold },
  fgRow: { y: 260, start: 20, colors: [HUE.g, HUE.f], bowlColor: HUE.f },
  noteText: { x: 440, y: 322, textAnchor: "middle", fill: HUE.ink, fontSize: "16" },
} as const;

/** Babak 2: the source's numbers. Successor then double gives 2(x + 1); double then successor gives 2x + 1. */
export function OrderScene({ frame, t }: ActProps) {
  const gf = Number(t.gfx ?? "8");
  const fg = Number(t.fgx ?? "7");
  const gfBowls = Number.isFinite(gf) ? gf : 0;
  const fgBowls = Number.isFinite(fg) ? fg : 0;
  const noteTextOpacity = grow(frame, 96, 106);
  return (
    <svg viewBox={CHN_VIEW} style={FULL_SIZE}>
      <OrderRow
        {...ORDER_SCENE.gfRow}
        frame={frame}
        title={t.gfTitle}
        rules={[t.fRule, t.gRule]}
        values={[t.x, t.fx, t.gfx]}
        bowls={gfBowls}
      />
      <OrderRow
        {...ORDER_SCENE.fgRow}
        frame={frame}
        title={t.fgTitle}
        rules={[t.gRule, t.fRule]}
        values={[t.x, t.gx, t.fgx]}
        bowls={fgBowls}
      />
      <text {...ORDER_SCENE.noteText} opacity={noteTextOpacity}>
        {t.orderNote}
      </text>
    </svg>
  );
}
