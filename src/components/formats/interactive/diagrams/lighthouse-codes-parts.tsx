import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { INK, NO_OUTLINE, washOf } from "./inks";

interface BoatPosition {
  x: number;
  y: number;
}

const SEA = washOf(INK.secondary, 14);
/** Lantern glass of the signals p, m, h, k, j: white, red, green, yellow, orange. */
export const GLASS = ["#f2efe8", "#e5533d", "#3fbf7f", "#f2c14e", "#f08a3c"];
/** Pak Darwis's book f: reply index (a, b, s, t) per signal; -1 = an empty page (f(k)↑, f(j)↑). */
export const VALUES = [0, 1, 2, -1, -1];
export const LAMP = { x: 30, y: 16 };
/** Boats in a shallow arc to the right of the island, one per signal. */
export const BOATS = [
  { x: 50, y: 64 },
  { x: 65, y: 71 },
  { x: 81, y: 74 },
  { x: 97, y: 71 },
  { x: 112, y: 64 },
];

export type Glyph = "long" | "short3" | "sweep" | "slow2";
export const GLYPHS: Glyph[] = ["long", "short3", "sweep", "slow2"];

const GLYPH_MARK = {
  longBar: { stroke: INK.gold, strokeWidth: "2.2" },
  shortDot: { r: 1.2, fill: INK.gold, stroke: NO_OUTLINE },
  sweepArc: { stroke: INK.gold, strokeWidth: "1.6" },
  slowDot: { r: 1.6, fill: INK.gold, stroke: NO_OUTLINE },
} as const;

interface GlyphMarkProps {
  readonly glyph: Glyph;
  readonly x: number;
  readonly y: number;
}

/** A reply's light pattern as a tiny mark: a bar, three dots, an arc, two dots. */
export function GlyphMark({ glyph, x, y }: GlyphMarkProps) {
  const whenLong = () => {
    const longBarPath = `M${x - 5} ${y} H${x + 5}`;
    return <path d={longBarPath} {...GLYPH_MARK.longBar} />;
  };
  const whenThreeShort = () => {
    const renderThreeDot = (dotOffset: number) => (
      <circle key={dotOffset} cx={x + dotOffset} cy={y} {...GLYPH_MARK.shortDot} />
    );
    const threeDots = map([-3.5, 0, 3.5], renderThreeDot);
    return <>{threeDots}</>;
  };
  const whenSweep = () => {
    const sweepArcPath = `M${x - 5} ${y + 2} Q${x} ${y - 5} ${x + 5} ${y + 2}`;
    return <path d={sweepArcPath} {...GLYPH_MARK.sweepArc} />;
  };
  const whenTwoSlow = () => {
    const renderTwoDot = (dotOffset: number) => (
      <circle key={dotOffset} cx={x + dotOffset} cy={y} {...GLYPH_MARK.slowDot} />
    );
    const twoDots = map([-2.5, 2.5], renderTwoDot);
    return <>{twoDots}</>;
  };
  return match(glyph)
    .with("long", whenLong)
    .with("short3", whenThreeShort)
    .with("sweep", whenSweep)
    .with("slow2", whenTwoSlow)
    .exhaustive();
}

const SEA_LINE = { d: "M2 80 H118", stroke: INK.soft, strokeWidth: "1", opacity: 0.5 } as const;

export function Sea() {
  return <path {...SEA_LINE} />;
}

const TOWER = {
  island: { cx: 30, cy: 74, rx: 24, ry: 6, fill: SEA, stroke: INK.soft, strokeWidth: "1.2" },
  rocks: { d: "M12 73 q4 -8 9 -1 M40 73 q5 -9 10 0 M22 74 q3 -5 6 0", stroke: INK.soft, strokeWidth: "1.3" },
  body: { d: "M25 72 L27 24 H33 L35 72 Z", stroke: INK.soft, strokeWidth: "1.6" },
  gallery: { d: "M23 24 H37 M24 10 Q30 4 36 10", stroke: INK.soft, strokeWidth: "1.6" },
  lantern: { x: 26, y: 10, width: 8, height: 12, rx: 1, stroke: INK.soft, strokeWidth: "1.2" },
} as const;

interface TowerProps {
  readonly isLampLit?: boolean;
}

export function Tower({ isLampLit = false }: TowerProps) {
  const lampFill = isLampLit ? INK.gold : "none";
  const lampOpacity = isLampLit ? 0.85 : 1;
  return (
    <>
      <ellipse {...TOWER.island} />
      <path {...TOWER.rocks} />
      <path {...TOWER.body} />
      <path {...TOWER.gallery} />
      <rect {...TOWER.lantern} fill={lampFill} opacity={lampOpacity} />
    </>
  );
}

const BOAT = {
  hull: { stroke: INK.soft, strokeWidth: "1.3" },
  mast: { stroke: INK.soft, strokeWidth: "1" },
  lantern: { width: 4, height: 4, rx: 0.8, stroke: INK.soft, strokeWidth: "0.8" },
} as const;

interface BoatProps {
  readonly x: number;
  readonly y: number;
  readonly glass: string;
  readonly isDark?: boolean;
}

function Boat({ x, y, glass, isDark = false }: BoatProps) {
  const boatOpacity = isDark ? 0.55 : 1;
  const hullPath = `M${x - 6} ${y} H${x + 6} L${x + 4} ${y + 4} H${x - 4} Z`;
  const mastPath = `M${x} ${y} V${y - 9}`;
  const lantern = { x: x - 2, y: y - 13 };
  return (
    <g opacity={boatOpacity}>
      <path d={hullPath} {...BOAT.hull} />
      <path d={mastPath} {...BOAT.mast} />
      <rect {...lantern} {...BOAT.lantern} fill={glass} />
    </g>
  );
}

interface FleetProps {
  readonly isDimmed?: boolean;
}

export function Fleet({ isDimmed = false }: FleetProps) {
  const renderBoat = (boat: BoatPosition, index: number) => {
    const isBoatDark = isDimmed && VALUES[index] < 0;
    return <Boat key={index} x={boat.x} y={boat.y} glass={GLASS[index]} isDark={isBoatDark} />;
  };
  const boats = map(BOATS, renderBoat);
  return <>{boats}</>;
}
