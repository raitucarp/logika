import React from "react";
import { flatMap, join, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { BEATS, BOOK, SONGS, TUNE, TUNE_SET } from "@/components/assembly3d/sculpt-kolintang-example";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 18%, transparent)";
const STRUCK = "color-mix(in srgb, var(--accent-gold) 70%, transparent)";
const X0 = 14;
const Y0 = 10;
const CW = 8.5;
const CH = 6.6;
const OMA_Y = Y0 + SONGS * CH + 6;

const bx = (n: number) => round(X0 + (n - 1) * CW, 2);
const by = (k: number) => round(Y0 + (k - 1) * CH, 2);

function Num({ x, y, v, color = INK, size = 3.6 }: { readonly x: number; readonly y: number; readonly v: number | string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** Step 1 · the stand: one resonator trough per song row, Oma Tine's trough in front, beat numbers on top. */
function Frame() {
  const songBars = map(range(1, SONGS + 1), (k) => <rect key={k} x={X0 - 1.5} y={by(k) + 0.2} width={BEATS * CW + 1.5} height={CH - 0.6} rx={1} fill={WOOD} stroke={INK} strokeWidth="0.7" />);
  const beatNumbers = map(range(1, BEATS + 1), (n) => <Num key={n} x={bx(n) + CW / 2 - 0.6} y={Y0 - 2} v={n} size={3.2} />);
  const songLabels = map(range(1, SONGS + 1), (k) => <Num key={`s${k}`} x={X0 - 6} y={by(k) + 4.4} v={`s${k}`} size={3.2} />);
  return (
    <>
      {songBars}
      <rect x={X0 - 1.5} y={OMA_Y - 0.6} width={BEATS * CW + 1.5} height={CH} rx={1} stroke={TEAL} strokeWidth="1" />
      {beatNumbers}
      {songLabels}
      <path d={`M${X0 + BEATS * CW + 2} ${Y0 + 18} h4 M${X0 - 6} ${Y0 + SONGS * CH + 1.5} v2`} stroke={INK} strokeWidth="0.8" strokeDasharray="1 1" />
    </>
  );
}

/** The bars of the song rows: plain (step 2), or light for a strike and dark for a rest (step 3 on). */
function Bars({ isPainted, ring }: { readonly isPainted: boolean; readonly ring?: (k: number, n: number) => string | null }) {
  const bookBars = flatMap(range(1, SONGS + 1), (k) =>
    map(range(1, BEATS + 1), (n) => {
      const bit = BOOK[k - 1]?.[n - 1] ?? 0;
      const stroke = ring?.(k, n) ?? INK;
      const barFill = isPainted && bit === 1 ? STRUCK : "none";
      const barStrokeWidth = stroke === INK ? 0.6 : 1.3;
      return (
        <rect key={`${k}-${n}`} x={bx(n) + 0.4} y={by(k) + 0.9} width={CW - 1.6} height={CH - 2} rx={0.8}
          fill={barFill} stroke={stroke} strokeWidth={barStrokeWidth} />
      );
    })
  );
  return <>{bookBars}</>;
}

/** Oma Tine's row: the flipped diagonal on beats 1 … 6, question marks where the book has no song yet. */
function OmaRow({ isClashing }: { readonly isClashing?: boolean }) {
  const omaBars = map(range(1, BEATS + 1), (n) => {
    const isKnown = n <= SONGS;
    const omaFill = TUNE[n - 1] === 1 ? STRUCK : "none";
    const omaStroke = isClashing ? RED : TEAL;
    return isKnown ? (
      <rect key={n} x={bx(n) + 0.4} y={OMA_Y + 0.3} width={CW - 1.6} height={CH - 2} rx={0.8} fill={omaFill} stroke={omaStroke} strokeWidth="1.1" />
    ) : (
      <Num key={n} x={bx(n) + CW / 2 - 0.6} y={OMA_Y + 4} v="?" size={3.4} />
    );
  });
  return (
    <>
      <Num x={X0 - 6} y={OMA_Y + 4} v="s̄" color={TEAL} size={3.6} />
      {omaBars}
    </>
  );
}

/** Step 6 · Oma's two mallets and the slate with the same tune read as a set of beats. */
function MalletsAndSlate() {
  const mallets = map([0, 1], (i) => (
    <g key={i}>
      <path d={`M${92 + i * 6} ${66 - i * 2} L${104 + i * 6} ${48 - i * 2}`} stroke={INK} strokeWidth="1" />
      <circle cx={92 + i * 6} cy={66 - i * 2} r={2} fill={RED} stroke="none" />
    </g>
  ));
  const clashLines = map(range(1, SONGS + 1), (k) => <path key={k} d={`M${bx(k) + CW / 2 - 0.6} ${by(k) + CH - 0.8} L${bx(k) + CW / 2 - 0.6} ${OMA_Y}`} stroke={RED} strokeWidth="0.35" strokeDasharray="0.8 0.8" opacity={0.8} />);
  return (
    <>
      {mallets}
      <rect x={88} y={14} width={28} height={22} rx={1.5} stroke={INK} strokeWidth="1" />
      <Num x={102} y={23} v="Z̄ =" size={4} color={TEAL} />
      <Num x={102} y={31} v={`{${join(TUNE_SET, ", ")}, …}`} size={3.8} color={TEAL} />
      {clashLines}
    </>
  );
}

const diagonal = (k: number, n: number) => (k === n ? GOLD : null);
const clash = (k: number, n: number) => (k === n ? RED : null);

export function KolintangRowsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Frame />)
    .with(2, () => <><Frame /><Bars isPainted={false} /></>)
    .with(3, () => <><Frame /><Bars isPainted /></>)
    .with(4, () => <><Frame /><Bars isPainted ring={diagonal} /></>)
    .with(5, () => <><Frame /><Bars isPainted ring={diagonal} /><OmaRow /></>)
    .otherwise(() => <><Frame /><Bars isPainted ring={clash} /><OmaRow isClashing /><MalletsAndSlate /></>);
}
