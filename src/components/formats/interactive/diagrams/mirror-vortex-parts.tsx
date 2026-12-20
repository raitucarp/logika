import React from "react";
import { times } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

const NESTED_SHELF = {
  outerShelf: {
    x: "18",
    y: "14",
    width: "84",
    height: "56",
    rx: "6",
    stroke: INK.secondary,
    strokeWidth: "2",
    fill: washOf(INK.secondary, 8),
  },
  innerShelf: {
    x: "28",
    y: "26",
    width: "30",
    height: "32",
    rx: "4",
    stroke: INK.gold,
    strokeWidth: "1.8",
    fill: washOf(INK.gold, 14),
  },
  core: { x: "35", y: "35", width: "16", height: "14", rx: "3", stroke: INK.primary, strokeWidth: "1.6" },
  firstBall: { cx: "78", cy: "34", r: "5", fill: INK.primary, stroke: NO_OUTLINE },
  secondBall: { cx: "88", cy: "50", r: "5", fill: INK.gold, stroke: NO_OUTLINE },
} as const;

export function NestedShelf() {
  return (
    <>
      <rect {...NESTED_SHELF.outerShelf} />
      <rect {...NESTED_SHELF.innerShelf} />
      <rect {...NESTED_SHELF.core} />
      <circle {...NESTED_SHELF.firstBall} />
      <circle {...NESTED_SHELF.secondBall} />
    </>
  );
}

const SELF_MIRROR = {
  mirror: { cx: "60", cy: "40" },
  stand: { d: "M60 70 V78 M50 78 H70", stroke: INK.soft, strokeWidth: "1.6" },
  question: { x: "96", y: "30", fill: INK.primary, fontSize: "16", fontWeight: "bold", stroke: NO_OUTLINE },
} as const;

const renderMirror = (index: number) => {
  const mirrorStroke = index % 2 === 0 ? INK.secondary : INK.gold;
  const mirrorFill = index === 0 ? washOf(INK.secondary, 10) : "none";
  const mirror = { rx: 26 * Math.pow(0.7, index), ry: 30 * Math.pow(0.7, index), strokeWidth: 2.1 - index * 0.3 };
  return <ellipse key={index} {...SELF_MIRROR.mirror} {...mirror} stroke={mirrorStroke} fill={mirrorFill} />;
};

export function SelfMirror() {
  const mirrors = times(4, renderMirror);
  return (
    <>
      {mirrors}
      <path {...SELF_MIRROR.stand} />
      <text {...SELF_MIRROR.question}>?</text>
    </>
  );
}

const SIEVE_GATE = {
  gate: {
    d: "M52 70 V24 L56 18 L60 24 V70 M64 70 V24 L68 18 L72 24 V70",
    stroke: INK.gold,
    strokeWidth: "1.9",
    fill: washOf(INK.gold, 16),
  },
  leftBall: { cx: "22", cy: "36", r: "5", fill: INK.secondary, stroke: NO_OUTLINE },
  rightBall: { cx: "98", cy: "36", r: "5", fill: INK.secondary, stroke: NO_OUTLINE },
  through: { d: "M30 36 H90 M85 32 L90 36 L85 40", stroke: INK.secondary, strokeWidth: "1.6" },
  turnedBall: { cx: "26", cy: "58", r: "5", fill: INK.primary, stroke: NO_OUTLINE },
  turnBack: { d: "M33 58 Q46 50 48 58 Q46 66 36 64", stroke: INK.primary, strokeWidth: "1.5", strokeDasharray: "3 2" },
} as const;

export function SieveGate() {
  return (
    <>
      <path {...SIEVE_GATE.gate} />
      <circle {...SIEVE_GATE.leftBall} />
      <circle {...SIEVE_GATE.rightBall} />
      <path {...SIEVE_GATE.through} />
      <circle {...SIEVE_GATE.turnedBall} />
      <path {...SIEVE_GATE.turnBack} />
    </>
  );
}
