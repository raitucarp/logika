"use client";

import React from "react";
import { interpolate, Easing } from "remotion";
import { map, range, split, times } from "lodash-es";
import { classHex } from "@/components/formats/labs/eqv-palette";
import { CLAMP, TONE_HEX, grow } from "./prop-scene-kit-parts";
import { EQV_VIEW } from "./eqv-scene-axioms";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const BIN = { left: 40, width: 800, gap: 24, top: 200, height: 96 };
const ROW_Y = 70;

const REMAINDER_SCENE = {
  bin: { y: BIN.top, height: BIN.height, rx: 16, fillOpacity: 0.14, strokeWidth: "2.5" },
  binText: { y: BIN.top + BIN.height + 26, textAnchor: "middle", fontSize: "19", fontWeight: "bold" },
  binSubscript: { baselineShift: "sub", fontSize: "13" },
  dot: { r: 15, fill: "#13202e", strokeWidth: "2.5" },
  dotText: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "15", fontWeight: "bold" },
  stamp: { transform: "translate(440, 30)" },
  stampPlate: { x: -170, y: -20, width: 340, height: 38, rx: 19, fill: "rgba(15,23,42,0.9)", stroke: TONE_HEX.gold, strokeWidth: "2.5" },
  stampText: { y: 6, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
} as const;

interface RemainderBinsProps {
  readonly n: number;
  readonly binW: number;
  readonly t: StageLabels;
}

/** One bin for each remainder. */
function RemainderBins({ n, binW, t }: RemainderBinsProps) {
  const binNames = split(t.binNames ?? "", "|");
  const remainderBins = times(n, (r) => {
    const x = BIN.left + r * (binW + BIN.gap);
    const binSuffix = binNames[r] ? ` · ${binNames[r]}` : "";
    const binTextX = x + binW / 2;
    return (
      <g key={r}>
        <rect x={x} {...REMAINDER_SCENE.bin} width={binW} fill={classHex(r)} stroke={classHex(r)} />
        <text x={binTextX} {...REMAINDER_SCENE.binText} fill={classHex(r)}>
          [{r}]<tspan {...REMAINDER_SCENE.binSubscript}>{n}</tspan>
          {binSuffix}
        </text>
      </g>
    );
  });
  return <>{remainderBins}</>;
}

interface FallingNumbersProps {
  readonly frame: number;
  readonly n: number;
  readonly binW: number;
  readonly t: StageLabels;
}

/** The numbers, dropping one by one into their bins. */
function FallingNumbers({ frame, n, binW, t }: FallingNumbersProps) {
  const count = Math.max(n, Number(t.numberCount ?? 15));
  const perBin = Math.ceil(count / n);
  const slot = Math.min(36, (binW - 16) / perBin);
  const spacing = BIN.width / count;
  const fallingDots = map(range(count), (i) => {
    const start = 4 + i * 5;
    const appear = grow(frame, start, start + 4);
    const fall = interpolate(frame, [start + 8, start + 20], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
    const r = i % n;
    const from = { x: BIN.left + spacing * (i + 0.5), y: ROW_Y };
    const to = { x: BIN.left + r * (binW + BIN.gap) + 8 + slot * (Math.floor(i / n) + 0.5), y: BIN.top + BIN.height / 2 };
    const x = from.x + (to.x - from.x) * fall;
    const y = from.y + (to.y - from.y) * fall;
    const dotStroke = fall > 0.95 ? classHex(r) : TONE_HEX.base;
    const dotTextY = y + 6;
    return (
      <g key={i} opacity={appear}>
        <circle cx={x} cy={y} {...REMAINDER_SCENE.dot} stroke={dotStroke} />
        <text x={x} y={dotTextY} {...REMAINDER_SCENE.dotText}>
          {i}
        </text>
      </g>
    );
  });
  return <>{fallingDots}</>;
}

/** Babak 3: the numbers 0, 1, 2, … drop one by one into the bin of their remainder on division by n. */
export function RemainderScene({ frame, t }: ActProps) {
  const n = Math.max(2, Number(t.modN ?? 3));

  const binW = (BIN.width - (n - 1) * BIN.gap) / n;

  const stampOpacity = grow(frame, 96, 106);
  return (
    <svg viewBox={EQV_VIEW} style={FULL_SIZE}>
      <RemainderBins n={n} binW={binW} t={t} />
      <FallingNumbers frame={frame} n={n} binW={binW} t={t} />
      <g opacity={stampOpacity} {...REMAINDER_SCENE.stamp}>
        <rect {...REMAINDER_SCENE.stampPlate} />
        <text {...REMAINDER_SCENE.stampText}>{t.remainderStamp}</text>
      </g>
    </svg>
  );
}
