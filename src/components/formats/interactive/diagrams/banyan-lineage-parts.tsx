import React from "react";
import { map } from "lodash-es";
import { INK, washOf } from "./inks";

const KNOT_DOT = { strokeWidth: "1.6" } as const;

/** A knot on the banyan: a small filled circle; `tone` is a theme colour. */
export function Knot({
  x,
  y,
  r = 4,
  tone = INK.soft,
}: {
  readonly x: number;
  readonly y: number;
  readonly r?: number;
  readonly tone?: string;
}) {
  const dotFill = washOf(tone, 30);
  return <circle cx={x} cy={y} r={r} stroke={tone} {...KNOT_DOT} fill={dotFill} />;
}

const TWIG_LINE = { strokeLinecap: "round" } as const;

export const Twig = ({
  d,
  tone = INK.soft,
  w = 1.8,
  dash,
}: {
  readonly d: string;
  readonly tone?: string;
  readonly w?: number;
  readonly dash?: string;
}) => <path d={d} stroke={tone} strokeWidth={w} {...TWIG_LINE} strokeDasharray={dash} />;

const GROUND = {
  root: { w: 0.9, dash: "2 2" },
  soil: { d: "M8 78 H112", stroke: INK.soft, strokeWidth: "1.6" },
} as const;

/** Ground line with a few aerial roots hanging beside the trunk. */
export function Ground() {
  const rootTwigs = map([44, 50, 70, 76], (x) => {
    const rootPath = `M${x} 62 V78`;
    return <Twig key={x} d={rootPath} {...GROUND.root} />;
  });
  return (
    <>
      <path {...GROUND.soil} />
      {rootTwigs}
    </>
  );
}

const ROOT_KNOT = {
  link: { tone: INK.gold, w: 1.2, dash: "3 2.5" },
  knot: { r: 3.2 },
  trunk: { d: "M52 78 Q56 66 56 58 H64 Q64 66 68 78 Z", stroke: INK.soft, strokeWidth: "1.6", fill: washOf(INK.soft, 14) },
  rootKnot: { x: 60, y: 54, r: 6, tone: INK.gold },
} as const;

export function RootKnot() {
  const rootKnots = map(
    [
      [30, 22],
      [60, 14],
      [90, 22],
    ],
    ([x, y]) => {
      const linkPath = `M60 48 Q${(60 + x) / 2} ${y + 18} ${x} ${y + 5}`;
      return (
        <g key={x}>
          <Twig d={linkPath} {...ROOT_KNOT.link} />
          <Knot x={x} y={y} {...ROOT_KNOT.knot} />
        </g>
      );
    },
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
  ancestor: { x: 60, r: 4.5 },
  trunk: { d: "M60 76 V12", w: 4 },
  branches: { d: "M60 50 Q76 44 88 36 M60 30 Q44 24 32 18", w: 1.4 },
  rightKnot: { x: 88, y: 36, r: 3 },
  leftKnot: { x: 32, y: 18, r: 3 },
  bracket: { d: "M74 72 H82 V28 H74", stroke: INK.secondary, strokeWidth: "1.4" },
} as const;

export function AncestorTrunk() {
  const ys = [70, 50, 30, 12];
  const ancestorKnots = map(ys, (y, i) => {
    const knotTone = i < 3 ? INK.secondary : INK.soft;
    return <Knot key={y} {...ANCESTOR_TRUNK.ancestor} y={y} tone={knotTone} />;
  });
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
