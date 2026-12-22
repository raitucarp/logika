"use client";

import React from "react";
import { interpolate, Easing } from "remotion";
import { map, range, split, times } from "lodash-es";
import { classHex } from "@/components/formats/labs/equivalence-palette";
import { CLAMP, TONE_HEX, grow } from "./prop-scene-kit-parts";
import { EQUIVALENCE_VIEW } from "./equivalence-scene-axioms";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const BIN = { left: 40, width: 800, gap: 24, top: 200, height: 96 };
const ROW_Y = 70;

const REMAINDER_SCENE = {
  bin: { y: BIN.top, height: BIN.height, rx: 16, fillOpacity: 0.14, strokeWidth: "2.5" },
  binText: { y: BIN.top + BIN.height + 26, textAnchor: "middle", fontSize: "19", fontWeight: "bold" },
  binSubscript: { baselineShift: "sub", fontSize: "13" },
  dot: { r: 15, fill: "#13202e", strokeWidth: "2.5" },
  dotText: { textAnchor: "middle", fill: "#F6F0E4", fontSize: "15", fontWeight: "bold" },
  stamp: { transform: "translate(440, 30)" },
  stampPlate: {
    x: -170,
    y: -20,
    width: 340,
    height: 38,
    rx: 19,
    fill: "rgba(15,23,42,0.9)",
    stroke: TONE_HEX.gold,
    strokeWidth: "2.5",
  },
  stampText: { y: 6, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
} as const;

interface RemainderBinsProps {
  readonly modulus: number;
  readonly binWidth: number;
  readonly labels: StageLabels;
}

/** One bin for each remainder. */
function RemainderBins({ modulus, binWidth, labels }: RemainderBinsProps) {
  const binNames = split(labels.binNames ?? "", "|");
  const renderRemainderBin = (index: number) => {
    const x = BIN.left + index * (binWidth + BIN.gap);
    const binSuffix = binNames[index] ? ` · ${binNames[index]}` : "";
    const binTextX = x + binWidth / 2;
    return (
      <g key={index}>
        <rect x={x} {...REMAINDER_SCENE.bin} width={binWidth} fill={classHex(index)} stroke={classHex(index)} />
        <text x={binTextX} {...REMAINDER_SCENE.binText} fill={classHex(index)}>
          [{index}]<tspan {...REMAINDER_SCENE.binSubscript}>{modulus}</tspan>
          {binSuffix}
        </text>
      </g>
    );
  };
  const remainderBins = times(modulus, renderRemainderBin);
  return <>{remainderBins}</>;
}

interface FallingNumbersProps {
  readonly frame: number;
  readonly modulus: number;
  readonly binWidth: number;
  readonly labels: StageLabels;
}

/** The numbers, dropping one by one into their bins. */
function FallingNumbers({ frame, modulus, binWidth, labels }: FallingNumbersProps) {
  const count = Math.max(modulus, Number(labels.numberCount ?? 15));
  const perBin = Math.ceil(count / modulus);
  const slot = Math.min(36, (binWidth - 16) / perBin);
  const spacing = BIN.width / count;
  const renderFallingDot = (index: number) => {
    const start = 4 + index * 5;
    const appear = grow(frame, start, start + 4);
    const fall = interpolate(frame, [start + 8, start + 20], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
    const remainder = index % modulus;
    const from = { x: BIN.left + spacing * (index + 0.5), y: ROW_Y };
    const to = {
      x: BIN.left + remainder * (binWidth + BIN.gap) + 8 + slot * (Math.floor(index / modulus) + 0.5),
      y: BIN.top + BIN.height / 2,
    };
    const x = from.x + (to.x - from.x) * fall;
    const y = from.y + (to.y - from.y) * fall;
    const dotStroke = fall > 0.95 ? classHex(remainder) : TONE_HEX.base;
    const dotTextY = y + 6;
    return (
      <g key={index} opacity={appear}>
        <circle cx={x} cy={y} {...REMAINDER_SCENE.dot} stroke={dotStroke} />
        <text x={x} y={dotTextY} {...REMAINDER_SCENE.dotText}>
          {index}
        </text>
      </g>
    );
  };
  const fallingDots = map(range(count), renderFallingDot);
  return <>{fallingDots}</>;
}

/** Babak 3: the numbers 0, 1, 2, … drop one by one into the bin of their remainder on division by n. */
export function RemainderScene({ frame, labels }: ActionProps) {
  const modulus = Math.max(2, Number(labels.modN ?? 3));

  const binWidth = (BIN.width - (modulus - 1) * BIN.gap) / modulus;

  const stampOpacity = grow(frame, 96, 106);
  return (
    <Drawing.Canvas viewBox={EQUIVALENCE_VIEW} style={FULL_SIZE}>
      <RemainderBins modulus={modulus} binWidth={binWidth} labels={labels} />
      <FallingNumbers frame={frame} modulus={modulus} binWidth={binWidth} labels={labels} />
      <Drawing.Group opacity={stampOpacity} {...REMAINDER_SCENE.stamp}>
        <Drawing.Rectangle {...REMAINDER_SCENE.stampPlate} />
        <Drawing.Text {...REMAINDER_SCENE.stampText}>{labels.remainderStamp}</Drawing.Text>
      </Drawing.Group>
    </Drawing.Canvas>
  );
}
