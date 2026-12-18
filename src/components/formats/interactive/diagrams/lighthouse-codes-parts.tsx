import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";

export const INK = "var(--ink-secondary)";
export const GOLD = "var(--accent-gold)";
export const RED = "var(--accent-primary)";
const SEA = "color-mix(in srgb, var(--accent-secondary) 14%, transparent)";
/** Lantern glass of the signals p, m, h, k, j: white, red, green, yellow, orange. */
export const GLASS = ["#f2efe8", "#e5533d", "#3fbf7f", "#f2c14e", "#f08a3c"];
/** Pak Darwis's book f: reply index (a, b, s, t) per signal; -1 = an empty page (f(k)↑, f(j)↑). */
export const VALUES = [0, 1, 2, -1, -1];
export const LAMP = { x: 30, y: 16 };
/** Boats in a shallow arc to the right of the island, one per signal. */
export const BOATS = [{ x: 50, y: 64 }, { x: 65, y: 71 }, { x: 81, y: 74 }, { x: 97, y: 71 }, { x: 112, y: 64 }];

type Glyph = "long" | "short3" | "sweep" | "slow2";
export const GLYPHS: Glyph[] = ["long", "short3", "sweep", "slow2"];

/** A reply's light pattern as a tiny mark: a bar, three dots, an arc, two dots. */
export function GlyphMark({ glyph, x, y }: { readonly glyph: Glyph; readonly x: number; readonly y: number }) {
  return match(glyph)
    .with("long", () => <path d={`M${x - 5} ${y} H${x + 5}`} stroke={GOLD} strokeWidth="2.2" />)
    .with("short3", () => {
      const threeDots = map([-3.5, 0, 3.5], (d) => <circle key={d} cx={x + d} cy={y} r={1.2} fill={GOLD} stroke="none" />);
      return <>{threeDots}</>;
    })
    .with("sweep", () => <path d={`M${x - 5} ${y + 2} Q${x} ${y - 5} ${x + 5} ${y + 2}`} stroke={GOLD} strokeWidth="1.6" />)
    .with("slow2", () => {
      const twoDots = map([-2.5, 2.5], (d) => <circle key={d} cx={x + d} cy={y} r={1.6} fill={GOLD} stroke="none" />);
      return <>{twoDots}</>;
    })
    .exhaustive();
}

export function Sea() {
  return <path d="M2 80 H118" stroke={INK} strokeWidth="1" opacity={0.5} />;
}

export function Tower({ isLampLit = false }: { readonly isLampLit?: boolean }) {
  const lampFill = isLampLit ? GOLD : "none";
  const lampOpacity = isLampLit ? 0.85 : 1;
  return (
    <>
      <ellipse cx={30} cy={74} rx={24} ry={6} fill={SEA} stroke={INK} strokeWidth="1.2" />
      <path d="M12 73 q4 -8 9 -1 M40 73 q5 -9 10 0 M22 74 q3 -5 6 0" stroke={INK} strokeWidth="1.3" />
      <path d="M25 72 L27 24 H33 L35 72 Z" stroke={INK} strokeWidth="1.6" />
      <path d="M23 24 H37 M24 10 Q30 4 36 10" stroke={INK} strokeWidth="1.6" />
      <rect x={26} y={10} width={8} height={12} rx={1} stroke={INK} strokeWidth="1.2" fill={lampFill} opacity={lampOpacity} />
    </>
  );
}

function Boat({ x, y, glass, isDark = false }: { readonly x: number; readonly y: number; readonly glass: string; readonly isDark?: boolean }) {
  const boatOpacity = isDark ? 0.55 : 1;
  return (
    <g opacity={boatOpacity}>
      <path d={`M${x - 6} ${y} H${x + 6} L${x + 4} ${y + 4} H${x - 4} Z`} stroke={INK} strokeWidth="1.3" />
      <path d={`M${x} ${y} V${y - 9}`} stroke={INK} strokeWidth="1" />
      <rect x={x - 2} y={y - 13} width={4} height={4} rx={0.8} fill={glass} stroke={INK} strokeWidth="0.8" />
    </g>
  );
}

export function Fleet({ isDimmed = false }: { readonly isDimmed?: boolean }) {
  const boats = map(BOATS, (b, i) => {
    const isBoatDark = isDimmed && VALUES[i] < 0;
    return <Boat key={i} x={b.x} y={b.y} glass={GLASS[i]} isDark={isBoatDark} />;
  });
  return <>{boats}</>;
}
