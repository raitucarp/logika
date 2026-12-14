import React from "react";
import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const SEA = "color-mix(in srgb, var(--accent-secondary) 14%, transparent)";
/** Lantern glass of the signals p, m, h, k, j: white, red, green, yellow, orange. */
const GLASS = ["#f2efe8", "#e5533d", "#3fbf7f", "#f2c14e", "#f08a3c"];
/** Pak Darwis's book f: reply index (a, b, s, t) per signal; -1 = an empty page (f(k)↑, f(j)↑). */
const VALUES = [0, 1, 2, -1, -1];
const LAMP = { x: 30, y: 16 };
/** Boats in a shallow arc to the right of the island, one per signal. */
const BOATS = [{ x: 50, y: 64 }, { x: 65, y: 71 }, { x: 81, y: 74 }, { x: 97, y: 71 }, { x: 112, y: 64 }];

type Glyph = "long" | "short3" | "sweep" | "slow2";
const GLYPHS: Glyph[] = ["long", "short3", "sweep", "slow2"];

/** A reply's light pattern as a tiny mark: a bar, three dots, an arc, two dots. */
function GlyphMark({ glyph, x, y }: { glyph: Glyph; x: number; y: number }) {
  return match(glyph)
    .with("long", () => <path d={`M${x - 5} ${y} H${x + 5}`} stroke={GOLD} strokeWidth="2.2" />)
    .with("short3", () => <>{map([-3.5, 0, 3.5], (d) => <circle key={d} cx={x + d} cy={y} r={1.2} fill={GOLD} stroke="none" />)}</>)
    .with("sweep", () => <path d={`M${x - 5} ${y + 2} Q${x} ${y - 5} ${x + 5} ${y + 2}`} stroke={GOLD} strokeWidth="1.6" />)
    .with("slow2", () => <>{map([-2.5, 2.5], (d) => <circle key={d} cx={x + d} cy={y} r={1.6} fill={GOLD} stroke="none" />)}</>)
    .exhaustive();
}

function Sea() {
  return <path d="M2 80 H118" stroke={INK} strokeWidth="1" opacity={0.5} />;
}

function Tower({ lamp = false }: { lamp?: boolean }) {
  return (
    <>
      <ellipse cx={30} cy={74} rx={24} ry={6} fill={SEA} stroke={INK} strokeWidth="1.2" />
      <path d="M12 73 q4 -8 9 -1 M40 73 q5 -9 10 0 M22 74 q3 -5 6 0" stroke={INK} strokeWidth="1.3" />
      <path d="M25 72 L27 24 H33 L35 72 Z" stroke={INK} strokeWidth="1.6" />
      <path d="M23 24 H37 M24 10 Q30 4 36 10" stroke={INK} strokeWidth="1.6" />
      <rect x={26} y={10} width={8} height={12} rx={1} stroke={INK} strokeWidth="1.2" fill={lamp ? GOLD : "none"} opacity={lamp ? 0.85 : 1} />
    </>
  );
}

function Boat({ x, y, glass, dark = false }: { x: number; y: number; glass: string; dark?: boolean }) {
  return (
    <g opacity={dark ? 0.55 : 1}>
      <path d={`M${x - 6} ${y} H${x + 6} L${x + 4} ${y + 4} H${x - 4} Z`} stroke={INK} strokeWidth="1.3" />
      <path d={`M${x} ${y} V${y - 9}`} stroke={INK} strokeWidth="1" />
      <rect x={x - 2} y={y - 13} width={4} height={4} rx={0.8} fill={glass} stroke={INK} strokeWidth="0.8" />
    </g>
  );
}

function Fleet({ dim = false }: { dim?: boolean }) {
  return <>{map(BOATS, (b, i) => <Boat key={i} x={b.x} y={b.y} glass={GLASS[i]} dark={dim && VALUES[i] < 0} />)}</>;
}

function Patterns() {
  return (
    <>
      <Sea />
      <Tower lamp />
      {map(GLYPHS, (g, j) => (
        <g key={g}>
          <rect x={56} y={12 + j * 15} width={22} height={11} rx={2} stroke={INK} strokeWidth="1.2" />
          <GlyphMark glyph={g} x={67} y={17.5 + j * 15} />
        </g>
      ))}
      <path d="M38 16 H52" stroke={GOLD} strokeWidth="1" opacity={0.7} />
    </>
  );
}

function Book() {
  return (
    <>
      <path d="M22 70 L60 64 L98 70 L98 20 L60 14 L22 20 Z M60 14 V64" stroke={INK} strokeWidth="1.6" />
      {map(VALUES, (v, i) => {
        const y = 24 + i * 9;
        return (
          <g key={i}>
            <rect x={64} y={y - 2.5} width={5} height={5} rx={1} fill={GLASS[i]} stroke={INK} strokeWidth="0.6" />
            <path d={`M74 ${y + 3.5} H95`} stroke={INK} strokeWidth="0.6" strokeDasharray={v < 0 ? "2 2" : undefined} />
            {v >= 0 && <GlyphMark glyph={GLYPHS[v]} x={85} y={y} />}
          </g>
        );
      })}
      <path d="M28 30 H52 M28 38 H50 M28 46 H52 M28 54 H48" stroke={INK} strokeWidth="0.6" opacity={0.6} />
    </>
  );
}

function DarkBuoys() {
  const dark = filter(range(BOATS.length), (i) => VALUES[i] < 0);
  return (
    <>
      <Sea />
      <g opacity={0.4}><Tower /></g>
      <Fleet dim />
      {map(dark, (i) => {
        const x = BOATS[i].x - 7;
        return (
          <g key={i}>
            <path d={`M${x - 3} 79 h6 l-1 -5 h-4 Z M${x} 74 V48`} stroke={INK} strokeWidth="1.2" />
            <circle cx={x} cy={46} r={2.4} fill="var(--ink-primary)" stroke={INK} strokeWidth="0.8" opacity={0.75} />
            <path d={`M${x} 40 V28 M${x - 3} 32 L${x} 27 L${x + 3} 32`} stroke={RED} strokeWidth="1.6" />
          </g>
        );
      })}
    </>
  );
}

function Beams() {
  return (
    <>
      <Sea />
      {map(BOATS, (b, i) => (VALUES[i] >= 0 ? <path key={i} d={`M${LAMP.x} ${LAMP.y} L${b.x} ${b.y - 11}`} stroke={GOLD} strokeWidth="2" opacity={0.85} /> : null))}
      <Tower lamp />
      <Fleet dim />
    </>
  );
}

export function LighthouseCodesDiagram({ stepNumber }: { stepNumber: number }) {
  return match(stepNumber)
    .with(1, () => <><Sea /><Tower /></>)
    .with(2, () => <><Sea /><g opacity={0.45}><Tower /></g><Fleet /></>)
    .with(3, () => <Patterns />)
    .with(4, () => <Book />)
    .with(5, () => <DarkBuoys />)
    .otherwise(() => <Beams />);
}
