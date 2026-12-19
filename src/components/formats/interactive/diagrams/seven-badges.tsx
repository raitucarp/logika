import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK, washOf } from "./inks";
import { Head, LoopStalls, TwoWayBridge, OneWayGate } from "./seven-badges-parts";

const CHAIN_SHORTCUT = {
  knot: { r: "5", fill: washOf(INK.secondary, 30), stroke: INK.secondary, strokeWidth: "1.6" },
  steps: { d: "M26 58 L55 34 M65 34 L94 58", stroke: INK.secondary, strokeWidth: "2" },
  firstHead: { d: "M50 35 L55 34 L54 39", color: INK.secondary },
  secondHead: { d: "M89 57 L94 58 L93 53", color: INK.secondary },
  shortcut: { d: "M28 66 Q60 80 92 66", stroke: INK.gold, strokeWidth: "2.4" },
  shortcutHead: { d: "M87 65 L92 66 L89 70", color: INK.gold },
} as const;

function ChainShortcut() {
  const pts = [
    [22, 62],
    [60, 30],
    [98, 62],
  ];
  const chainKnots = map(pts, ([x, y]) => <circle key={x} cx={x} cy={y} {...CHAIN_SHORTCUT.knot} />);
  return (
    <>
      <path {...CHAIN_SHORTCUT.steps} />
      <Head {...CHAIN_SHORTCUT.firstHead} />
      <Head {...CHAIN_SHORTCUT.secondHead} />
      <path {...CHAIN_SHORTCUT.shortcut} />
      <Head {...CHAIN_SHORTCUT.shortcutHead} />
      {chainKnots}
    </>
  );
}

const LANTERN_WEB = {
  webLine: { strokeWidth: "1.7" },
  lantern: { r: "6", fill: washOf(INK.gold, 40), stroke: INK.gold, strokeWidth: "1.6" },
} as const;

function LanternWeb() {
  const pts = [
    [32, 22],
    [88, 22],
    [88, 62],
    [32, 62],
  ];
  const links = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [0, 2],
    [1, 3],
  ];
  const webLines = map(links, ([a, b]) => {
    const lineStroke = a + b === 2 || a + b === 4 ? INK.gold : INK.secondary;
    const webLineKey = `${a}-${b}`;
    return (
      <line key={webLineKey} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={lineStroke} {...LANTERN_WEB.webLine} />
    );
  });
  const lanterns = map(pts, ([x, y]) => {
    const lanternKey = `${x}-${y}`;
    return <circle key={lanternKey} cx={x} cy={y} {...LANTERN_WEB.lantern} />;
  });
  return (
    <>
      {webLines}
      {lanterns}
    </>
  );
}

const BADGE_BOARD = {
  badge: { r: "6.5", strokeWidth: "1.8" },
  poles: { d: "M20 76 V16 M100 76 V16", stroke: INK.soft, strokeWidth: "2" },
  board: { x: "22", y: "18", width: "76", height: "44", rx: "4", stroke: INK.gold, strokeWidth: "1.8", fill: washOf(INK.gold, 8) },
  roof: { d: "M16 18 L60 6 L104 18", stroke: INK.primary, strokeWidth: "1.8" },
} as const;

function BadgeBoard() {
  const slots = [
    [33, 30],
    [51, 30],
    [69, 30],
    [87, 30],
    [42, 50],
    [60, 50],
    [78, 50],
  ];
  const tones = [INK.secondary, INK.secondary, INK.gold, INK.primary, INK.gold, INK.soft, INK.primary];
  const badges = map(slots, ([x, y], i) => {
    const badgeFill = washOf(tones[i], 26);
    return <circle key={i} cx={x} cy={y} {...BADGE_BOARD.badge} stroke={tones[i]} fill={badgeFill} />;
  });
  return (
    <>
      <path {...BADGE_BOARD.poles} />
      <rect {...BADGE_BOARD.board} />
      <path {...BADGE_BOARD.roof} />
      {badges}
    </>
  );
}

export function SevenBadgesDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <LoopStalls />)
    .with(2, () => <TwoWayBridge />)
    .with(3, () => <OneWayGate />)
    .with(4, () => <ChainShortcut />)
    .with(5, () => <LanternWeb />)
    .otherwise(() => <BadgeBoard />);
}
