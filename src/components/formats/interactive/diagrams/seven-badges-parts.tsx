import React from "react";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WARUNG = {
  awning: { strokeWidth: "1.8" },
  posts: { stroke: INK.soft, strokeWidth: "1.4" },
  counter: {
    y: "55",
    width: "22",
    height: "9",
    rx: "1.5",
    stroke: INK.soft,
    strokeWidth: "1.4",
    fill: washOf(INK.gold, 12),
  },
} as const;

interface WarungProps {
  readonly x: number;
  readonly tone: string;
}

/** A small warung outline (counter + awning) standing on the baseline at (x, 64). */
function Warung({ x, tone }: WarungProps) {
  const awning = { d: `M${x - 13} 46 L${x} 34 L${x + 13} 46 Z`, fill: washOf(tone, 22) };
  const postsPath = `M${x - 10} 46 V64 M${x + 10} 46 V64`;
  const counterX = x - 11;
  return (
    <g>
      <path {...awning} stroke={tone} {...WARUNG.awning} />
      <path d={postsPath} {...WARUNG.posts} />
      <rect x={counterX} {...WARUNG.counter} />
    </g>
  );
}

const HEAD_STROKE = { strokeWidth: "1.8", strokeLinejoin: "round" } as const;

interface HeadProps {
  readonly path: string;
  readonly color: string;
}

export const Head = ({ path: otherPath, color }: HeadProps) => <path d={otherPath} stroke={color} {...HEAD_STROKE} />;

const LOOP_STALLS = {
  leftStall: { x: 38, tone: INK.secondary },
  rightStall: { x: 82, tone: INK.primary },
  loop: { d: "M33 34 C20 12 56 12 43 32", stroke: INK.secondary, strokeWidth: "2" },
  loopHead: { path: "M40 29 L43 33 L45 28", color: INK.secondary },
  cross: { d: "M76 20 L88 32 M88 20 L76 32", stroke: INK.primary, strokeWidth: "1.6", strokeDasharray: "2.5 2" },
} as const;

export function LoopStalls() {
  return (
    <>
      <Warung {...LOOP_STALLS.leftStall} />
      <Warung {...LOOP_STALLS.rightStall} />
      <path {...LOOP_STALLS.loop} />
      <Head {...LOOP_STALLS.loopHead} />
      <path {...LOOP_STALLS.cross} />
    </>
  );
}

const TWO_WAY_BRIDGE = {
  leftWarung: { x: 28, tone: INK.gold },
  rightWarung: { x: 92, tone: INK.secondary },
  there: { d: "M32 32 Q60 6 88 32", stroke: INK.primary, strokeWidth: "2" },
  thereHead: { path: "M83 28 L88 32 L82 33", color: INK.primary },
  back: { d: "M88 38 Q60 22 32 38", stroke: INK.secondary, strokeWidth: "2" },
  backHead: { path: "M37 34 L32 38 L38 39", color: INK.secondary },
} as const;

export function TwoWayBridge() {
  return (
    <>
      <Warung {...TWO_WAY_BRIDGE.leftWarung} />
      <Warung {...TWO_WAY_BRIDGE.rightWarung} />
      <path {...TWO_WAY_BRIDGE.there} />
      <Head {...TWO_WAY_BRIDGE.thereHead} />
      <path {...TWO_WAY_BRIDGE.back} />
      <Head {...TWO_WAY_BRIDGE.backHead} />
    </>
  );
}

const ONE_WAY_GATE = {
  gate: {
    d: "M52 66 V30 L56 24 L60 30 V66 M64 66 V30 L68 24 L72 30 V66",
    stroke: INK.gold,
    strokeWidth: "1.8",
    fill: washOf(INK.gold, 14),
  },
  leftBall: { cx: "20", cy: "46", r: "5", fill: INK.secondary, stroke: NO_OUTLINE },
  rightBall: { cx: "100", cy: "46", r: "5", fill: INK.secondary, stroke: NO_OUTLINE },
  through: { d: "M26 40 Q60 16 94 40", stroke: INK.primary, strokeWidth: "2" },
  throughHead: { path: "M89 36 L94 40 L88 42", color: INK.primary },
  back: { d: "M94 54 Q60 74 26 54", stroke: INK.gold, strokeWidth: "1.6", strokeDasharray: "3 2.5" },
  cross: { d: "M55 58 L69 72 M69 58 L55 72", stroke: INK.primary, strokeWidth: "2.2" },
  loop: { d: "M104 41 C116 30 116 52 105 50", stroke: INK.secondary, strokeWidth: "1.6" },
} as const;

export function OneWayGate() {
  return (
    <>
      <path {...ONE_WAY_GATE.gate} />
      <circle {...ONE_WAY_GATE.leftBall} />
      <circle {...ONE_WAY_GATE.rightBall} />
      <path {...ONE_WAY_GATE.through} />
      <Head {...ONE_WAY_GATE.throughHead} />
      <path {...ONE_WAY_GATE.back} />
      <path {...ONE_WAY_GATE.cross} />
      <path {...ONE_WAY_GATE.loop} />
    </>
  );
}
