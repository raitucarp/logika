"use client";

import React from "react";
import { interpolate } from "remotion";
import { FULL_SIZE, type ActProps, STAGE_INK, type StageLabels } from "./stage-kit";

const CORAL = STAGE_INK.coral;
const TEAL = STAGE_INK.teal;
const GOLD = STAGE_INK.gold;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const TOKEN = {
  disc: { r: "30" },
  letter: { y: "10", textAnchor: "middle", fill: "#fff", fontSize: "30", fontWeight: "bold" },
} as const;

function Token({ x, y, label, fill }: { readonly x: number; readonly y: number; readonly label: string; readonly fill: string }) {
  const tokenTransform = `translate(${x}, ${y})`;
  return (
    <g transform={tokenTransform}>
      <circle {...TOKEN.disc} fill={fill} />
      <text {...TOKEN.letter}>{label}</text>
    </g>
  );
}

const PAIRS_ORDER_SCENE = {
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  unorderedTitle: { x: "215", y: "34", textAnchor: "middle", fill: GOLD, fontSize: "20", fontWeight: "bold" },
  leftBrace: { x: "80", y: "186", fill: GOLD, fontSize: "120", fontWeight: "300" },
  rightBrace: { x: "312", y: "186", fill: GOLD, fontSize: "120", fontWeight: "300" },
  samePlate: { x: "120", y: "248", width: "190", height: "40", rx: "20", fill: "rgba(94,234,212,0.16)", stroke: "#5EEAD4" },
  sameText: { x: "215", y: "275", textAnchor: "middle", fill: "#5EEAD4", fontSize: "18", fontWeight: "bold" },
  divider: { x1: "430", y1: "40", x2: "430", y2: "300", stroke: "rgba(148,163,184,0.25)", strokeDasharray: "6 6" },
  orderedTitle: { x: "645", y: "34", textAnchor: "middle", fill: GOLD, fontSize: "20", fontWeight: "bold" },
  leftAngle: { x: "500", y: "186", fill: GOLD, fontSize: "110", fontWeight: "300" },
  rightAngle: { x: "752", y: "186", fill: GOLD, fontSize: "110", fontWeight: "300" },
  firstText: { x: "595", y: "88", textAnchor: "middle", fill: CORAL, fontSize: "15", fontWeight: "bold" },
  secondText: { x: "695", y: "88", textAnchor: "middle", fill: TEAL, fontSize: "15", fontWeight: "bold" },
  firstSlot: { x: "560", y: "112", width: "70", height: "76", rx: "16", fill: "none", stroke: CORAL, strokeDasharray: "5 4" },
  secondSlot: { x: "660", y: "112", width: "70", height: "76", rx: "16", fill: "none", stroke: TEAL, strokeDasharray: "5 4" },
  verdictPlate: { x: "550", y: "248", width: "190", height: "40", rx: "20" },
  verdictText: { x: "645", y: "275", textAnchor: "middle", fontSize: "18", fontWeight: "bold" },
} as const;

interface UnorderedPairProps {
  readonly leftX: (from: number, to: number) => number;
  readonly lift: number;
  readonly a: string;
  readonly b: string;
  readonly t: StageLabels;
}

/** {a, b}: the two tokens trade places and the set stays the same. */
function UnorderedPair({ leftX, lift, a, b, t }: UnorderedPairProps) {
  const firstToken = { x: leftX(165, 265), y: 150 - lift };
  const secondToken = { x: leftX(265, 165), y: 150 + lift };
  return (
    <g>
      <text {...PAIRS_ORDER_SCENE.unorderedTitle}>{t.unorderedTitle}</text>
      <text {...PAIRS_ORDER_SCENE.leftBrace}>{"{"}</text>
      <text {...PAIRS_ORDER_SCENE.rightBrace}>{"}"}</text>
      <Token {...firstToken} label={a} fill={CORAL} />
      <Token {...secondToken} label={b} fill={TEAL} />
      <rect {...PAIRS_ORDER_SCENE.samePlate} />
      <text {...PAIRS_ORDER_SCENE.sameText}>{t.sameVerdict}</text>
    </g>
  );
}

interface OrderedPairProps {
  readonly leftX: (from: number, to: number) => number;
  readonly lift: number;
  readonly swap: number;
  readonly a: string;
  readonly b: string;
  readonly t: StageLabels;
}

/** ⟨a, b⟩: once the tokens trade places it is another pair. */
function OrderedPair({ leftX, lift, swap, a, b, t }: OrderedPairProps) {
  const isSwapped = swap > 0.98;
  const verdictFill = isSwapped ? "rgba(240,100,73,0.18)" : "rgba(148,163,184,0.1)";
  const verdictStroke = isSwapped ? CORAL : "rgba(148,163,184,0.4)";
  const verdictTextFill = isSwapped ? CORAL : "rgba(246,240,228,0.6)";
  const verdict = isSwapped ? t.diffVerdict : t.waitVerdict;
  const firstPlace = { x: leftX(595, 695), y: 150 - lift };
  const secondPlace = { x: leftX(695, 595), y: 150 + lift };
  return (
    <g>
      <text {...PAIRS_ORDER_SCENE.orderedTitle}>{t.orderedTitle}</text>
      <text {...PAIRS_ORDER_SCENE.leftAngle}>⟨</text>
      <text {...PAIRS_ORDER_SCENE.rightAngle}>⟩</text>
      <text {...PAIRS_ORDER_SCENE.firstText}>{t.first}</text>
      <text {...PAIRS_ORDER_SCENE.secondText}>{t.second}</text>
      <rect {...PAIRS_ORDER_SCENE.firstSlot} />
      <rect {...PAIRS_ORDER_SCENE.secondSlot} />
      <Token {...firstPlace} label={a} fill={CORAL} />
      <Token {...secondPlace} label={b} fill={TEAL} />
      <rect {...PAIRS_ORDER_SCENE.verdictPlate} fill={verdictFill} stroke={verdictStroke} />
      <text {...PAIRS_ORDER_SCENE.verdictText} fill={verdictTextFill}>
        {verdict}
      </text>
    </g>
  );
}

/** Babak 1: swapping inside { } changes nothing; swapping inside ⟨ ⟩ makes a different pair. */
export function PairsOrderScene({ frame, t }: ActProps) {
  const swap = interpolate(frame, [28, 68], [0, 1], clamp);
  const lift = Math.sin(swap * Math.PI) * 46;
  const a = t.pairA ?? "";
  const b = t.pairB ?? "";
  const leftX = (from: number, to: number) => from + (to - from) * swap;

  return (
    <svg {...PAIRS_ORDER_SCENE.canvas}>
      <UnorderedPair leftX={leftX} lift={lift} a={a} b={b} t={t} />

      <line {...PAIRS_ORDER_SCENE.divider} />

      <OrderedPair leftX={leftX} lift={lift} swap={swap} a={a} b={b} t={t} />
    </svg>
  );
}
