import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const RED = "var(--accent-primary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 16%, transparent)";
/** The floor of side m = 7 boards, U units each, with its top-left corner at (X, Y); panels of side n = 5. */
const M = 7;
const N = 5;
const U = 8;
const X = 6;
const Y = 12;
const W = M * U;
const P = (2 * N - M) * U;
const Q = (M - N) * U;

function Label({ x, y, v, color = INK, size = 4 }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** Step 1 · the floor of 7 × 7 boards. */
function Floor() {
  const gridLines = map(range(1, M), (i) => <path key={i} d={`M${X + i * U} ${Y} V${Y + W} M${X} ${Y + i * U} H${X + W}`} stroke={INK} strokeWidth="0.3" strokeOpacity="0.5" />);
  return (
    <>
      <rect x={X} y={Y} width={W} height={W} fill={WOOD} stroke={INK} strokeWidth="1.1" />
      {gridLines}
      <Label x={X + W / 2} y={Y + W + 7} v={String(M)} />
    </>
  );
}

/** Steps 2 and 3 · panel A (front-left, drawn lower-left) and panel B (back-right, upper-right). */
function Panel({ which }: { readonly which: "a" | "b" }) {
  const x = which === "a" ? X : X + W - N * U;
  const y = which === "a" ? Y + W - N * U : Y;
  const panelColor = which === "a" ? RED : GOLD;
  return (
    <>
      <rect x={x} y={y} width={N * U} height={N * U} fill={panelColor} fillOpacity="0.3" stroke={panelColor} strokeWidth="1.2" />
      <circle cx={x + (N * U) / 2} cy={y + (N * U) / 2} r={5} stroke={panelColor} strokeWidth="0.8" />
    </>
  );
}

/** Step 4 · the overlap of side p = 3. */
function Overlap() {
  return (
    <>
      <rect x={X + Q} y={Y + Q} width={P} height={P} fill={GOLD} fillOpacity="0.55" stroke={INK} strokeWidth="1.2" />
      <Label x={X + W / 2} y={Y + W / 2 + 1.5} v={String(P / U)} />
    </>
  );
}

/** Step 5 · the two bare corners of side q = 2. */
function Corners() {
  const corners = map([[X, Y], [X + W - Q, Y + W - Q]], ([x, y]) => (
    <g key={x}>
      <rect x={x + 1} y={y + 1} width={Q - 2} height={Q - 2} stroke={TEAL} strokeWidth="1" strokeDasharray="2 1.2" />
      <Label x={x + Q / 2} y={y + Q / 2 + 1.5} v={String(Q / U)} color={TEAL} />
    </g>
  ));
  return <>{corners}</>;
}

/** Step 6 · the measuring panel of side 1 (S units), the batten on its diagonal and the ruler in tenths beside it. */
function Measure() {
  const S = 24;
  const ox = 74;
  const oy = 44;
  const d = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
  const n = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
  const pt = (t: number, off: number) => ({ x: round(ox + d.x * t * S + n.x * off, 2), y: round(oy + d.y * t * S + n.y * off, 2) });
  const end = pt(1.6, 3);
  const measureTicks = map(range(0, 17), (k) => {
    const a = pt(k / 10, 2);
    const b = pt(k / 10, k % 5 === 0 ? 5 : 4);
    const isHot = k === 14 || k === 15;
    const tickStroke = isHot ? RED : INK;
    const tickWidth = isHot ? 0.9 : 0.4;
    return <path key={k} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={tickStroke} strokeWidth={tickWidth} />;
  });
  return (
    <>
      <rect x={ox} y={oy - S} width={S} height={S} fill={WOOD} stroke={RED} strokeWidth="1" />
      <path d={`M${ox} ${oy} L${ox + S} ${oy - S}`} stroke={GOLD} strokeWidth="1.6" />
      <path d={`M${pt(0, 3).x} ${pt(0, 3).y} L${end.x} ${end.y}`} stroke={INK} strokeWidth="2.2" strokeOpacity="0.35" />
      {measureTicks}
      <Label x={pt(1.25, 11).x} y={pt(1.25, 11).y} v="7/5" color={RED} size={3.6} />
      <Label x={pt(1.65, 9).x} y={pt(1.65, 9).y} v="3/2" color={RED} size={3.6} />
    </>
  );
}

export function TongkonanSquaresDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Floor />)
    .with(2, () => <><Floor /><Panel which="a" /></>)
    .with(3, () => <><Floor /><Panel which="a" /><Panel which="b" /></>)
    .with(4, () => <><Floor /><Panel which="a" /><Panel which="b" /><Overlap /></>)
    .with(5, () => <><Floor /><Panel which="a" /><Panel which="b" /><Overlap /><Corners /></>)
    .otherwise(() => <><Floor /><Panel which="a" /><Panel which="b" /><Overlap /><Corners /><Measure /></>);
}
