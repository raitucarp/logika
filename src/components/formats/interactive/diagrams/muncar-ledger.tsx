import React from "react";
import { filter, flatMap, head, last, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import type { IntSlip } from "@/data/schema/integers-lab";
import {
  BOARD_SIZE, HARIS_LINE, HARIS_SLIPS, NATS, RABU_LINE, RABU_SLIP, RACK_BALANCES, plateNum,
} from "@/components/assembly3d/sculpt-muncar-example";
import { balanceOf } from "@/components/formats/labs/int-math";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const TEAL = "var(--accent-secondary)";
const IN = "#2f6f9f";
const OUT = "#c0533a";
const FLOORTONE = "color-mix(in srgb, var(--ink-secondary) 8%, transparent)";
/** Board geometry: peg (m, k) at (px(m), py(k)), masuk to the right and keluar up. */
const STEP = 6.4;
const px = (m: number) => round(13 + m * STEP, 2);
const py = (k: number) => round(72 - k * STEP, 2);
const bx = (d: number) => 68 + (d - RACK_BALANCES[0]) * 5.9;

function Num({ x, y, v, color = INK, size = 3.6 }: { readonly x: number; readonly y: number; readonly v: string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** Step 1 · the hall floor, its four columns, and the low table. */
function Hall() {
  const pillars = map([[4, 6], [114, 6], [4, 78], [114, 78]], ([x, y]) => <rect key={`${x}-${y}`} x={x - 1.5} y={y - 1.5} width={3} height={3} fill={IN} stroke="none" />);
  return (
    <>
      <rect x={2} y={4} width={116} height={78} rx={3} fill={FLOORTONE} stroke={INK} strokeWidth="0.6" />
      {pillars}
      <rect x={5} y={20} width={58} height={62} rx={1.5} fill="none" stroke={INK} strokeWidth="0.8" />
    </>
  );
}

/** Step 2 · the board ℕ²: a peg per slip, numbers 0 … 7 along both edges. */
function Board() {
  const pegs = flatMap(NATS, (k) => map(NATS, (m) => ({ m, k })));
  const boardPegs = map(pegs, ({ m, k }) => <circle key={`${m}-${k}`} cx={px(m)} cy={py(k)} r={0.9} fill={INK} stroke="none" />);
  const axisNumbers = map(NATS, (n) => (
    <g key={n}>
      <Num x={px(n)} y={79.6} v={String(n)} color={IN} />
      <Num x={8} y={py(n) + 1.3} v={String(n)} color={OUT} />
    </g>
  ));
  return (
    <>
      {boardPegs}
      {axisNumbers}
    </>
  );
}

/** Step 3 · Wednesday's slip ⟨7, 2⟩: seven crates of fish in, two crates of ice out. */
function Crates() {
  const col = (x: number, n: number, color: string) =>
    map(range(n), (i) => <rect key={`${x}-${i}`} x={x} y={74 - i * 4.4} width={8} height={3.6} rx={0.6} fill={color} stroke="none" />);
  return (
    <>
      {col(80, RABU_SLIP.masuk, IN)}
      {col(92, RABU_SLIP.keluar, OUT)}
      <Num x={90} y={83} v={`⟨${RABU_SLIP.masuk}, ${RABU_SLIP.keluar}⟩`} size={4} />
    </>
  );
}

/** A box as a line on the board: ring at its simplest slip, then on past the edge with an arrowhead. */
function ClassLine({ line, color }: { readonly line: IntSlip[]; readonly color: string }) {
  const a = head(line);
  const b = last(line);
  if (!a || !b) return null;
  const ex = px(b.masuk) + STEP;
  const ey = py(b.keluar) - STEP;
  return (
    <g>
      <path d={`M${px(a.masuk)} ${py(a.keluar)} L${ex} ${ey}`} stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${ex + 1.6} ${ey - 1.6} L${ex - 1.6} ${ey - 0.6} L${ex + 0.6} ${ey + 1.6} Z`} fill={color} stroke="none" />
      <circle cx={px(a.masuk)} cy={py(a.keluar)} r={2.4} fill="none" stroke={color} strokeWidth="0.8" />
    </g>
  );
}

/** Step 4 · the teal box [0, 2] through ⟨0, 2⟩ and ⟨4, 6⟩, and the gold box [5, 0] through ⟨7, 2⟩. */
function Ropes() {
  return (
    <>
      <ClassLine line={RABU_LINE} color={GOLD} />
      <ClassLine line={HARIS_LINE} color={TEAL} />
    </>
  );
}

/** Out of the hall, into it, or balanced. */
const balanceColorOf = (balance: number) =>
  match(Math.sign(balance))
    .with(-1, () => OUT)
    .with(1, () => IN)
    .otherwise(() => GOLD);

/** Step 5 · Mbah Sumi's boxes −3 … +5 with the three slips filed. */
function Boxes() {
  const filed = [...HARIS_SLIPS, RABU_SLIP];
  const rackBoxes = map(RACK_BALANCES, (d) => {
    const balanceColor = balanceColorOf(d);
    const filedSheets = map(filter(filed, (s) => balanceOf(s) === d), (s, i) => <rect key={i} x={bx(d) - 2 + i * 0.8} y={9.5 - i * 1.6} width={4} height={2.4} fill="var(--bg-elevated)" stroke={INK} strokeWidth="0.3" />);
    return (
      <g key={d}>
        <rect x={bx(d) - 2.5} y={12} width={5} height={6} rx={0.6} fill="none" stroke={INK} strokeWidth="0.6" />
        <Num x={bx(d)} y={24} v={plateNum(d)} color={balanceColor} size={3.4} />
        {filedSheets}
      </g>
    );
  });
  return <>{rackBoxes}</>;
}

/** Step 6 · the gold rail along keluar = 0: n ↦ [n, 0]. */
function Rail() {
  const zeroPegs = map(NATS, (n) => <circle key={n} cx={px(n)} cy={py(0)} r={1.5} fill={GOLD} stroke="none" />);
  return (
    <>
      <path d={`M${px(0) - 2} ${py(0) + 2.6} H${px(BOARD_SIZE - 1) + 2}`} stroke={GOLD} strokeWidth="1.2" />
      {zeroPegs}
      <Num x={38} y={16} v="n ↦ [n, 0]" color={GOLD} size={4.4} />
    </>
  );
}

export function MuncarLedgerDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Hall />)
    .with(2, () => <><Hall /><Board /></>)
    .with(3, () => <><Hall /><Board /><Crates /></>)
    .with(4, () => <><Hall /><Board /><Crates /><Ropes /></>)
    .with(5, () => <><Hall /><Board /><Crates /><Ropes /><Boxes /></>)
    .otherwise(() => <><Hall /><Board /><Crates /><Ropes /><Boxes /><Rail /></>);
}
