"use client";

import React from "react";
import { isFinite, map, range } from "lodash-es";
import { interpolate } from "remotion";
import { CLAMP, grow } from "./prop-scene-kit-parts";
import { CHAIN_VIEW, HUE } from "./chain-scene-mini-chain";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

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
  const position = interpolate(
    local,
    [0, 14, 22, 36, 44, 58],
    [STOPS[0], MACHINE_X[0], MACHINE_X[0], MACHINE_X[1], MACHINE_X[1], STOPS[3] - 40],
    CLAMP
  );
  const shown = values[(local >= 18 ? 1 : 0) + (local >= 40 ? 1 : 0)];
  const renderMachine = (machineX: number, index: number) => {
    const machineKey = `m-${index}`;
    const machineBox = { x: machineX - 62, y: y - 28 };
    const machineTextY = y + 6;
    return (
      <g key={machineKey}>
        <rect {...machineBox} {...ORDER_ROW.machineBox} stroke={colors[index]} />
        <text x={machineX} y={machineTextY} {...ORDER_ROW.machineText} fill={colors[index]}>
          {rules[index]}
        </text>
      </g>
    );
  };
  const machines = map(MACHINE_X, renderMachine);
  const outputOpacity = local > 0 ? 1 : 0;
  const renderBowlIndex = (bowlIndex: number) => {
    const bowlKey = `b-${bowlIndex}`;
    const bowl = {
      cx: STOPS[3] + (bowlIndex % 4) * 34,
      cy: y - 18 + Math.floor(bowlIndex / 4) * 30,
      opacity: grow(local, 60 + bowlIndex * 2, 64 + bowlIndex * 2),
    };
    return <ellipse key={bowlKey} {...bowl} {...ORDER_ROW.bowl} fill={bowlColor} />;
  };
  const bowlsOut = map(range(bowls), renderBowlIndex);
  const titleTextY = y - 74;
  const numberDiscCenterY = y - 46;
  const numberTextY = y - 40;
  return (
    <g>
      <text {...ORDER_ROW.titleText} y={titleTextY}>
        {title}
      </text>
      <line {...ORDER_ROW.track} y1={y} y2={y} />
      {machines}
      <g opacity={outputOpacity}>
        <circle cx={position} cy={numberDiscCenterY} {...ORDER_ROW.numberDisc} />
        <text x={position} y={numberTextY} {...ORDER_ROW.numberText}>
          {shown}
        </text>
      </g>
      {bowlsOut}
    </g>
  );
}

const ORDER_SCENE = {
  firstThenSecondRow: { y: 120, start: 4, colors: [HUE.firstFunction, HUE.secondFunction], bowlColor: HUE.gold },
  secondThenFirstRow: {
    y: 260,
    start: 20,
    colors: [HUE.secondFunction, HUE.firstFunction],
    bowlColor: HUE.firstFunction,
  },
  noteText: { x: 440, y: 322, textAnchor: "middle", fill: HUE.ink, fontSize: "16" },
} as const;

/** Babak 2: the source's numbers. Successor then double gives 2(x + 1); double then successor gives 2x + 1. */
export function OrderScene({ frame, labels }: ActionProps) {
  const successorFirst = Number(labels.gfx ?? "8");
  const foreground = Number(labels.fgx ?? "7");
  const successorFirstBowls = isFinite(successorFirst) ? successorFirst : 0;
  const foregroundBowls = isFinite(foreground) ? foreground : 0;
  const noteTextOpacity = grow(frame, 96, 106);
  return (
    <Drawing.Canvas viewBox={CHAIN_VIEW} style={FULL_SIZE}>
      <OrderRow
        {...ORDER_SCENE.firstThenSecondRow}
        frame={frame}
        title={labels.gfTitle}
        rules={[labels.fRule, labels.gRule]}
        values={[labels.x, labels.fx, labels.gfx]}
        bowls={successorFirstBowls}
      />
      <OrderRow
        {...ORDER_SCENE.secondThenFirstRow}
        frame={frame}
        title={labels.fgTitle}
        rules={[labels.gRule, labels.fRule]}
        values={[labels.x, labels.gx, labels.fgx]}
        bowls={foregroundBowls}
      />
      <Drawing.Text {...ORDER_SCENE.noteText} opacity={noteTextOpacity}>
        {labels.orderNote}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
