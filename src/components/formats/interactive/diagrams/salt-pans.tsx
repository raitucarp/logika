import React from "react";
import { flatMap, join, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { panText, triangle, walkOf, zigCode, zigPan } from "@/components/formats/labs/zig-math";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const BRINE = "color-mix(in srgb, var(--accent-secondary) 18%, transparent)";
const SIDE = 5;
const CELL = 11;
const X0 = 22;
const Y0 = 18;
const cx = (m: number) => X0 + m * CELL + CELL / 2;
const cy = (n: number) => Y0 + n * CELL + CELL / 2;
const ZIG = walkOf("zigzag", triangle(SIDE));

/** The corner of the field: brine pans between dikes, the dikes running on past the edge (the field has no end). */
function Field() {
  const end = X0 + SIDE * CELL;
  const foot = Y0 + SIDE * CELL;
  const pans = map(range(SIDE), (n) => map(range(SIDE), (m) => <rect key={`${n},${m}`} x={X0 + m * CELL + 1} y={Y0 + n * CELL + 1} width={CELL - 2} height={CELL - 2} rx={1} fill={BRINE} stroke="none" />));
  const ridges = map(range(SIDE + 1), (i) => (
    <g key={i}>
      <path d={`M${X0} ${Y0 + i * CELL} H${end}`} stroke={INK} strokeWidth="1.1" />
      <path d={`M${end} ${Y0 + i * CELL} h7`} stroke={INK} strokeWidth="1" strokeDasharray="1.5 1.5" />
      <path d={`M${X0 + i * CELL} ${Y0} V${foot}`} stroke={INK} strokeWidth="1.1" />
      <path d={`M${X0 + i * CELL} ${foot} v6`} stroke={INK} strokeWidth="1" strokeDasharray="1.5 1.5" />
    </g>
  ));
  return (
    <>
      {pans}
      {ridges}
    </>
  );
}

function Windmill() {
  const sails = map([20, 110, 200, 290], (a) => <path key={a} d={`M104 14 l${Math.round(Math.cos((a * Math.PI) / 180) * 9)} ${Math.round(Math.sin((a * Math.PI) / 180) * 9)}`} />);
  return (
    <g stroke={INK} strokeWidth="1.1">
      <path d="M98 40 L104 14 L110 40 M100 32 H108" />
      {sails}
      <path d="M4 10 H116" strokeWidth="2.2" stroke="var(--accent-secondary)" opacity={0.5} />
    </g>
  );
}

function Heads() {
  const columnNumbers = map(range(SIDE), (i) => <text key={`c${i}`} x={cx(i)} y={Y0 - 3}>{i}</text>);
  const rowNumbers = map(range(SIDE), (i) => <text key={`r${i}`} x={X0 - 5} y={cy(i) + 2}>{i}</text>);
  return (
    <g fontSize="5" fill="var(--ink-primary)" stroke="none" textAnchor="middle" fontWeight="bold">
      {columnNumbers}
      {rowNumbers}
    </g>
  );
}

function RowRope() {
  const y = cy(0);
  const rowCrosses = map(range(1, SIDE), (n) => <path key={n} d={`M${X0 - 9} ${cy(n) - 2} l3 3 m0 -3 l-3 3`} stroke={RED} strokeWidth="1" />);
  return (
    <>
      <path d={`M${cx(0)} ${y} H${X0 + SIDE * CELL + 14}`} stroke={RED} strokeWidth="2" />
      <path d={`M${X0 + SIDE * CELL + 14} ${y - 3} l5 3 l-5 3 Z`} fill={RED} stroke="none" />
      {rowCrosses}
    </>
  );
}

function ZigCord() {
  const zigzagPoints = join(map(ZIG, ({ n, m }) => `${cx(m)},${cy(n)}`), " ");
  return <polyline points={zigzagPoints} stroke={GOLD} strokeWidth="1.8" strokeLinejoin="round" fill="none" />;
}

function HeapsAndSlate() {
  const heaps = map(ZIG, (p) => <path key={`${p.n},${p.m}`} d={`M${cx(p.m) - 4} ${cy(p.n) + 3} L${cx(p.m)} ${cy(p.n) - 3} L${cx(p.m) + 4} ${cy(p.n) + 3} Z`} fill="var(--bg-surface, #fff)" stroke={INK} strokeWidth="0.8" />);
  const slateCodes = flatMap(range(SIDE), (n) => map(range(SIDE - n), (m) => <text key={`${n},${m}`} x={89 + m * 6} y={46 + n * 6}>{zigCode({ n, m })}</text>));
  return (
    <>
      {heaps}
      <rect x={84} y={40} width={33} height={33} rx={2} fill="var(--ink-primary)" opacity={0.85} stroke="none" />
      <g fontSize="4" fill={GOLD} stroke="none" textAnchor="middle">
        {slateCodes}
      </g>
    </>
  );
}

function Rack() {
  const bay = (r: number, k: number) => ({ x: 46 + k * 15, y: 14 + r * 15 });
  const cord = walkOf("zigzag", triangle(4));
  const rackLines = map(range(1, 4), (i) => <path key={i} d={`M${44 + i * 15.5} 12 V74 M44 ${12 + i * 15.5} H106`} stroke={INK} strokeWidth="1" />);
  const cordPoints = join(map(cord, ({ n, m }) => `${bay(n, m).x + 6},${bay(n, m).y + 8}`), " ");
  const cordLoops = map(cord, (p) => <ellipse key={`${p.n},${p.m}`} cx={bay(p.n, p.m).x + 6} cy={bay(p.n, p.m).y + 8} rx={5} ry={4.5} stroke={INK} strokeWidth="0.9" />);
  const rowLabels = map(range(4), (r) => <text key={r} x={41} y={bay(r, 0).y + 9}>{panText(zigPan(r))}</text>);
  const columnLabels = map(range(4), (k) => <text key={k} x={bay(0, k).x + 6} y={9}>{k}</text>);
  return (
    <>
      <rect x={44} y={12} width={62} height={62} stroke={INK} strokeWidth="1.6" />
      {rackLines}
      {cordLoops}
      <polyline points={cordPoints} stroke={GOLD} strokeWidth="1.5" fill="none" />
      <g fontSize="4.6" fill="var(--ink-primary)" stroke="none" textAnchor="end" fontWeight="bold">
        {rowLabels}
      </g>
      <g fontSize="5" fill="var(--ink-primary)" stroke="none" textAnchor="middle" fontWeight="bold">
        {columnLabels}
      </g>
    </>
  );
}

export function SaltPansDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <><Windmill /><Field /></>)
    .with(2, () => <><Field /><Heads /></>)
    .with(3, () => <><Field /><Heads /><RowRope /></>)
    .with(4, () => <><Field /><Heads /><ZigCord /></>)
    .with(5, () => <><Field /><ZigCord /><HeapsAndSlate /></>)
    .otherwise(() => <Rack />);
}
