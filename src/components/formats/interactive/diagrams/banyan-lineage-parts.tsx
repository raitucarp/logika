import React from "react";
import { map } from "lodash-es";
import { INK, washOf } from "./inks";

const KNOT_DOT = { strokeWidth: "1.6" } as const;

interface KnotProps {
  readonly x: number;
  readonly y: number;
  readonly radius?: number;
  readonly tone?: string;
}

/** A knot on the banyan: a small filled circle; `tone` is a theme colour. */
export function Knot({ x, y, radius = 4, tone = INK.soft }: KnotProps) {
  const dotFill = washOf(tone, 30);
  return <circle cx={x} cy={y} r={radius} stroke={tone} {...KNOT_DOT} fill={dotFill} />;
}

const TWIG_LINE = { strokeLinecap: "round" } as const;

interface TwigProps {
  readonly path: string;
  readonly tone?: string;
  readonly width?: number;
  readonly dash?: string;
}

export const Twig = ({ path: otherPath, tone = INK.soft, width = 1.8, dash }: TwigProps) => (
  <path d={otherPath} stroke={tone} strokeWidth={width} {...TWIG_LINE} strokeDasharray={dash} />
);

const GROUND = {
  root: { width: 0.9, dash: "2 2" },
  soil: { d: "M8 78 H112", stroke: INK.soft, strokeWidth: "1.6" },
} as const;

const renderRootTwig = (x: number) => {
  const rootPath = `M${x} 62 V78`;
  return <Twig key={x} path={rootPath} {...GROUND.root} />;
};

/** Ground line with a few aerial roots hanging beside the trunk. */
export function Ground() {
  const rootTwigs = map([44, 50, 70, 76], renderRootTwig);
  return (
    <>
      <path {...GROUND.soil} />
      {rootTwigs}
    </>
  );
}

const ROOT_KNOT = {
  link: { tone: INK.gold, width: 1.2, dash: "3 2.5" },
  knot: { radius: 3.2 },
  trunk: {
    d: "M52 78 Q56 66 56 58 H64 Q64 66 68 78 Z",
    stroke: INK.soft,
    strokeWidth: "1.6",
    fill: washOf(INK.soft, 14),
  },
  rootKnot: { x: 60, y: 54, radius: 6, tone: INK.gold },
} as const;

const renderRootKnot = ([x, y]: number[]) => {
  const linkPath = `M60 48 Q${(60 + x) / 2} ${y + 18} ${x} ${y + 5}`;
  return (
    <g key={x}>
      <Twig path={linkPath} {...ROOT_KNOT.link} />
      <Knot x={x} y={y} {...ROOT_KNOT.knot} />
    </g>
  );
};

export function RootKnot() {
  const rootKnots = map(
    [
      [30, 22],
      [60, 14],
      [90, 22],
    ],
    renderRootKnot
  );
  return (
    <>
      <Ground />
      <path {...ROOT_KNOT.trunk} />
      <Knot {...ROOT_KNOT.rootKnot} />
      {rootKnots}
    </>
  );
}

const ANCESTOR_TRUNK = {
  ancestor: { x: 60, radius: 4.5 },
  trunk: { path: "M60 76 V12", width: 4 },
  branches: { path: "M60 50 Q76 44 88 36 M60 30 Q44 24 32 18", width: 1.4 },
  rightKnot: { x: 88, y: 36, radius: 3 },
  leftKnot: { x: 32, y: 18, radius: 3 },
  bracket: { d: "M74 72 H82 V28 H74", stroke: INK.secondary, strokeWidth: "1.4" },
} as const;

const renderAncestorKnot = (y: number, index: number) => {
  const knotTone = index < 3 ? INK.secondary : INK.soft;
  return <Knot key={y} {...ANCESTOR_TRUNK.ancestor} y={y} tone={knotTone} />;
};

export function AncestorTrunk() {
  const yValues = [70, 50, 30, 12];
  const ancestorKnots = map(yValues, renderAncestorKnot);
  return (
    <>
      <Ground />
      <Twig {...ANCESTOR_TRUNK.trunk} />
      {ancestorKnots}
      <Twig {...ANCESTOR_TRUNK.branches} />
      <Knot {...ANCESTOR_TRUNK.rightKnot} />
      <Knot {...ANCESTOR_TRUNK.leftKnot} />
      <path {...ANCESTOR_TRUNK.bracket} />
    </>
  );
}
