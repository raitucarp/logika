"use client";

import React from "react";
import { interpolate, Easing } from "remotion";
import { map, range, split, times } from "lodash-es";
import { classHex } from "@/components/formats/labs/eqv-palette";
import { CLAMP, TONE_HEX, grow } from "./prop-scene-kit";
import { EQV_VIEW } from "./eqv-scene-axioms";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const BIN = { left: 40, width: 800, gap: 24, top: 200, height: 96 };
const ROW_Y = 70;

/** Babak 3: the numbers 0, 1, 2, … drop one by one into the bin of their remainder on division by n. */
export function RemainderScene({ frame, t }: ActProps) {
  const n = Math.max(2, Number(t.modN ?? 3));
  const count = Math.max(n, Number(t.numberCount ?? 15));
  const binW = (BIN.width - (n - 1) * BIN.gap) / n;
  const perBin = Math.ceil(count / n);
  const slot = Math.min(36, (binW - 16) / perBin);
  const spacing = BIN.width / count;
  const binNames = split(t.binNames ?? "", "|");

  const remainderBins = times(n, (r) => {
    const x = BIN.left + r * (binW + BIN.gap);
    const binSuffix = binNames[r] ? ` · ${binNames[r]}` : "";
    return (
      <g key={r}>
        <rect x={x} y={BIN.top} width={binW} height={BIN.height} rx={16} fill={classHex(r)} fillOpacity={0.14} stroke={classHex(r)} strokeWidth="2.5" />
        <text x={x + binW / 2} y={BIN.top + BIN.height + 26} textAnchor="middle" fill={classHex(r)} fontSize="19" fontWeight="bold">
          [{r}]<tspan baselineShift="sub" fontSize="13">{n}</tspan>
          {binSuffix}
        </text>
      </g>
    );
  });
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
    return (
      <g key={i} opacity={appear}>
        <circle cx={x} cy={y} r={15} fill="#13202e" stroke={dotStroke} strokeWidth="2.5" />
        <text x={x} y={y + 6} textAnchor="middle" fill="#F6F0E4" fontSize="15" fontWeight="bold">{i}</text>
      </g>
    );
  });
  return (
    <svg viewBox={EQV_VIEW} style={FULL_SIZE}>
      {remainderBins}
      {fallingDots}
      <g opacity={grow(frame, 96, 106)} transform="translate(440, 30)">
        <rect x={-170} y={-20} width={340} height={38} rx={19} fill="rgba(15,23,42,0.9)" stroke={TONE_HEX.gold} strokeWidth="2.5" />
        <text y={6} textAnchor="middle" fill={TONE_HEX.gold} fontSize="19" fontWeight="bold">{t.remainderStamp}</text>
      </g>
    </svg>
  );
}
