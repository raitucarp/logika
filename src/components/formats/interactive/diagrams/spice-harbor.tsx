import React from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, washOf } from "./inks";
import { Islet, Head, Waves, IsletCluster, OneWayLane, RoundTrip } from "./spice-harbor-parts";

const LONELY_ISLET = {
  reef: { cx: "60", cy: "50", r: "24", stroke: INK.gold, strokeWidth: "1.4", strokeDasharray: "3 3" },
  islet: { x: 60, y: 52, radius: 13 },
  tower: { d: "M56 46 V24 h8 V46", stroke: INK.soft, strokeWidth: "1.5", fill: washOf(INK.soft, 10) },
  lantern: { d: "M54 24 L60 17 L66 24 Z", stroke: INK.primary, strokeWidth: "1.5", fill: washOf(INK.primary, 30) },
  light: { d: "M68 20 l10 -4 M68 23 l11 1", stroke: INK.gold, strokeWidth: "1.4" },
} as const;

function LonelyIslet() {
  return (
    <>
      <circle {...LONELY_ISLET.reef} />
      <Islet {...LONELY_ISLET.islet} />
      <path {...LONELY_ISLET.tower} />
      <path {...LONELY_ISLET.lantern} />
      <path {...LONELY_ISLET.light} />
      <Waves />
    </>
  );
}

const PAIR_BOARD = {
  pairDot: { r: "3", strokeWidth: "1.2" },
  board: {
    x: "36",
    y: "8",
    width: "48",
    height: "48",
    rx: "3",
    stroke: INK.gold,
    strokeWidth: "1.8",
    fill: washOf(INK.gold, 8),
  },
  legs: { d: "M38 56 V78 M82 56 V78", stroke: INK.soft, strokeWidth: "2" },
} as const;

function PairBoard() {
  const lit = ["1-1", "1-2", "1-3", "2-3"];
  const createPairDot = (row: number) => {
    const renderColumn = (column: number) => {
      const isOn = includes(lit, `${row}-${column}`);
      const dotStroke = isOn ? INK.primary : INK.soft;
      const dotFill = isOn ? INK.primary : "none";
      const pairDotKey = `${row}-${column}`;
      const pairDot = { cx: 36 + column * 9.6, cy: 8 + row * 9.6 };
      return <circle key={pairDotKey} {...pairDot} {...PAIR_BOARD.pairDot} stroke={dotStroke} fill={dotFill} />;
    };
    return map([1, 2, 3, 4], renderColumn);
  };
  const pairDots = map([1, 2, 3, 4], createPairDot);
  return (
    <>
      <rect {...PAIR_BOARD.board} />
      <path {...PAIR_BOARD.legs} />
      {pairDots}
    </>
  );
}

const MAP_SCROLL = {
  port: { r: "4.5", stroke: INK.secondary, strokeWidth: "1.4", fill: washOf(INK.secondary, 30) },
  chart: {
    x: "22",
    y: "18",
    width: "76",
    height: "46",
    rx: "2",
    stroke: INK.soft,
    strokeWidth: "1.4",
    fill: washOf(INK.gold, 12),
  },
  rollers: { d: "M20 14 V68 M100 14 V68", stroke: INK.gold, strokeWidth: "3.2", strokeLinecap: "round" },
  routes: {
    d: "M43 34 H54 M42 37 L56 51 M60 39 V48 M35 30 C30 20 46 20 41 30",
    stroke: INK.primary,
    strokeWidth: "1.4",
  },
  routeHead: { path: "M52 32 L55 34 L52 36", color: INK.primary },
} as const;

const renderPortDot = ([x, y]: number[]) => {
  const portKey = `${x}-${y}`;
  return <circle key={portKey} cx={x} cy={y} {...MAP_SCROLL.port} />;
};

function MapScroll() {
  const portDots = map(
    [
      [38, 34],
      [60, 34],
      [60, 54],
      [82, 34],
    ],
    renderPortDot
  );
  return (
    <>
      <rect {...MAP_SCROLL.chart} />
      <path {...MAP_SCROLL.rollers} />
      {portDots}
      <path {...MAP_SCROLL.routes} />
      <Head {...MAP_SCROLL.routeHead} />
    </>
  );
}

const whenOne = () => <IsletCluster />;
const whenTwo = () => <OneWayLane />;
const whenThree = () => <RoundTrip />;
const whenFour = () => <LonelyIslet />;
const whenFive = () => <PairBoard />;
const otherwiseMapScroll = () => <MapScroll />;

export function SpiceHarborDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseMapScroll);
}
