import React from "react";
import { map } from "lodash-es";
import { INK, washOf } from "./inks";

const STUPA_OUTLINE = { strokeWidth: "1.5" } as const;

interface StupaProps {
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly tone?: string;
}

/** A small stupa outline standing on (x, y): square foot, bell and finial; `s` scales it. */
export function Stupa({ x, y, scale = 1, tone = INK.soft }: StupaProps) {
  const foot = { x: x - 6 * scale, y: y - 3 * scale, width: 12 * scale, height: 3 * scale, fill: washOf(tone, 18) };
  const bell = {
    d: `M${x - 5 * scale} ${y - 3 * scale} Q${x - 5 * scale} ${y - 13 * scale} ${x} ${y - 13 * scale} Q${x + 5 * scale} ${y - 13 * scale} ${x + 5 * scale} ${y - 3 * scale}`,
    fill: washOf(tone, 14),
  };
  const finialPath = `M${x} ${y - 13 * scale} V${y - 18 * scale}`;
  return (
    <g stroke={tone} {...STUPA_OUTLINE}>
      <rect {...foot} />
      <path {...bell} />
      <path d={finialPath} stroke={INK.gold} />
    </g>
  );
}

const HEAD_STROKE = { strokeWidth: "1.8", strokeLinejoin: "round" } as const;

interface HeadProps {
  readonly path: string;
  readonly color: string;
}

export const Head = ({ path: otherPath, color }: HeadProps) => <path d={otherPath} stroke={color} {...HEAD_STROKE} />;

const RINGED_STONES = {
  stupa: { y: 66, scale: 1.2 },
  ring: { stroke: INK.gold, strokeWidth: "1.8" },
  ground: { d: "M14 66 H106", stroke: INK.soft, strokeWidth: "2" },
} as const;

const renderRingedStone = (x: number) => {
  const ringPath = `M${x - 3} 44 C${x - 14} 24 ${x + 14} 24 ${x + 3} 44`;
  const ringHeadPath = `M${x} 42 L${x + 3} 45 L${x + 5} 41`;
  return (
    <g key={x}>
      <Stupa x={x} {...RINGED_STONES.stupa} />
      <path d={ringPath} {...RINGED_STONES.ring} />
      <Head path={ringHeadPath} color={INK.gold} />
    </g>
  );
};

export function RingedStones() {
  const ringedStones = map([32, 60, 88], renderRingedStone);
  return (
    <>
      <path {...RINGED_STONES.ground} />
      {ringedStones}
    </>
  );
}

const CHAIN_STAIRS = {
  stairs: { d: "M10 76 H38 V62 H74 V48 H110", stroke: INK.soft, strokeWidth: "1.8", fill: washOf(INK.soft, 8) },
  steps: { d: "M28 46 Q42 36 56 34 M64 32 Q78 24 92 20", stroke: INK.secondary, strokeWidth: "1.8" },
  firstHead: { path: "M52 32 L56 34 L52 37", color: INK.secondary },
  secondHead: { path: "M88 18 L92 20 L88 23", color: INK.secondary },
  shortcut: { d: "M24 44 Q50 2 94 16", stroke: INK.gold, strokeWidth: "2.2" },
  shortcutHead: { path: "M89 12 L94 16 L89 19", color: INK.gold },
} as const;

const renderStupa = ([x, y]: number[]) => {
  const stupaY = y - 6;
  return <Stupa key={x} x={x} y={stupaY} />;
};

export function ChainStairs() {
  const spots = [
    [24, 70],
    [60, 56],
    [96, 42],
  ];
  const stupas = map(spots, renderStupa);
  return (
    <>
      <path {...CHAIN_STAIRS.stairs} />
      {stupas}
      <path {...CHAIN_STAIRS.steps} />
      <Head {...CHAIN_STAIRS.firstHead} />
      <Head {...CHAIN_STAIRS.secondHead} />
      <path {...CHAIN_STAIRS.shortcut} />
      <Head {...CHAIN_STAIRS.shortcutHead} />
    </>
  );
}

const ONE_WAY_GATE = {
  gate: {
    d: "M48 70 V40 L52 34 L56 40 V70 M64 70 V40 L68 34 L72 40 V70",
    stroke: INK.soft,
    strokeWidth: "1.8",
    fill: washOf(INK.soft, 14),
  },
  leftStupa: { x: 20, y: 70 },
  rightStupa: { x: 100, y: 62 },
  rightPost: { d: "M100 62 V70", stroke: INK.soft },
  through: { d: "M24 48 Q60 14 96 40", stroke: INK.secondary, strokeWidth: "2" },
  throughHead: { path: "M91 36 L96 40 L90 42", color: INK.secondary },
  back: { d: "M96 48 Q60 82 24 56", stroke: INK.gold, strokeWidth: "1.6", strokeDasharray: "3 2.5" },
  cross: { d: "M53 60 L67 74 M67 60 L53 74", stroke: INK.primary, strokeWidth: "2.2" },
  loop: { d: "M104 40 C116 28 116 50 105 46", stroke: INK.gold, strokeWidth: "1.6" },
} as const;

export function OneWayGate() {
  return (
    <>
      <path {...ONE_WAY_GATE.gate} />
      <Stupa {...ONE_WAY_GATE.leftStupa} />
      <Stupa {...ONE_WAY_GATE.rightStupa} />
      <path {...ONE_WAY_GATE.rightPost} />
      <path {...ONE_WAY_GATE.through} />
      <Head {...ONE_WAY_GATE.throughHead} />
      <path {...ONE_WAY_GATE.back} />
      <path {...ONE_WAY_GATE.cross} />
      <path {...ONE_WAY_GATE.loop} />
    </>
  );
}
