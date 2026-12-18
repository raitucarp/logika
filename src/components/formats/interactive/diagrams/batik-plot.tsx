import React from "react";
import { includes, map, range, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const WAX = "var(--accent-secondary)";
const RED = "var(--accent-primary)";
const GOLD = "var(--accent-gold)";
const INK = "var(--ink-secondary)";
const CLOTH = "color-mix(in srgb, var(--accent-gold) 10%, transparent)";
/** Nila, soga, mengkudu: the three dye jars, first row lowest. */
const DYES = ["#2d3a8c", "#8a5a2b", "#a8322b"];

/** Babah Liong's order f(j) = n, f(b) = m, f(h) = m, f(k) = n as row indices (n lowest). */
const VALUES = [0, 2, 2, 0];
const graph: [number, number][] = map(VALUES, (j, i): [number, number] => [i, j]);
/** Laras's practice cloth L: column k twice, column h bare. */
const PRACTICE: [number, number][] = [[0, 0], [1, 2], [3, 0], [3, 1]];

interface SheetProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly cols?: number;
  readonly dots?: [number, number][];
  readonly bad?: number[];
}

/** A sheet of mori with charcoal lines (cols × 3 rows, first row at the bottom); dots are wax. */
function Sheet({ x, y, cell, cols = 4, dots = [], bad = [] }: SheetProps) {
  const cx = (i: number) => x + i * cell + cell / 2;
  const cy = (j: number) => y + 3 * cell - j * cell - cell / 2;
  const columnLines = map(range(1, cols), (k) => <path key={`v${k}`} d={`M${x + k * cell} ${y} V${y + 3 * cell}`} stroke={INK} strokeWidth="0.5" opacity={0.6} />);
  const rowLines = map(range(1, 3), (k) => <path key={`h${k}`} d={`M${x} ${y + k * cell} H${x + cols * cell}`} stroke={INK} strokeWidth="0.5" opacity={0.6} />);
  const waxDots = map(dots, ([i, j]) => {
    const dotFill = includes(bad, i) ? RED : WAX;
    return <circle key={`${i}-${j}`} cx={cx(i)} cy={cy(j)} r={cell * 0.28} fill={dotFill} stroke="none" />;
  });
  const badColumnMarks = map(bad, (i) => <path key={`b${i}`} d={`M${cx(i) - cell * 0.3} ${y + 3 * cell + 6} H${cx(i) + cell * 0.3}`} stroke={RED} strokeWidth="3" />);
  return (
    <g>
      <rect x={x - 2} y={y - 2} width={cols * cell + 4} height={3 * cell + 4} rx={1.5} fill={CLOTH} stroke={INK} strokeWidth="1.4" />
      {columnLines}
      {rowLines}
      {waxDots}
      {badColumnMarks}
    </g>
  );
}

function Pemidangan({ dots = [] }: { readonly dots?: [number, number][] }) {
  return (
    <>
      <path d="M30 78 V12 M90 78 V12 M26 12 H94" stroke={INK} strokeWidth="2.4" />
      <path d="M24 78 H36 M84 78 H96" stroke={INK} strokeWidth="2.4" />
      <Sheet x={36} y={18} cell={12} dots={dots} />
    </>
  );
}

function Waxed() {
  return (
    <>
      <Pemidangan dots={graph} />
      <path d="M100 66 H112 L110 74 H102 Z" stroke={INK} strokeWidth="1.6" />
      <path d="M99 52 L108 42" stroke={INK} strokeWidth="1.6" />
      <circle cx={98} cy={54} r={2.6} fill={GOLD} stroke="none" />
    </>
  );
}

function LightTest() {
  const lightBars = map(range(4), (i) => <path key={i} d={`M${38 + i * 12} 62 H${46 + i * 12}`} stroke={WAX} strokeWidth="3" />);
  return (
    <>
      <Pemidangan dots={graph} />
      <circle cx={60} cy={36} r={5} fill={GOLD} stroke="none" opacity={0.85} />
      <path d="M60 36 L38 20 M60 36 L82 20 M60 36 L38 52 M60 36 L82 52" stroke={GOLD} strokeWidth="1" opacity={0.6} />
      {lightBars}
    </>
  );
}

function PracticeRack() {
  return (
    <>
      <path d="M24 78 V12 M96 78 V12 M20 12 H100" stroke={INK} strokeWidth="2.2" />
      <Sheet x={36} y={18} cell={12} dots={PRACTICE} bad={[2, 3]} />
    </>
  );
}

function CutStrips() {
  return (
    <>
      <Sheet x={10} y={22} cell={12} cols={1} dots={[[0, 0]]} />
      <Sheet x={40} y={30} cell={12} cols={2} dots={[[0, 2], [1, 2]]} />
      <Sheet x={78} y={22} cell={12} cols={1} dots={[[0, 0]]} />
      <path d="M26 16 V64 M70 16 V64" stroke={INK} strokeWidth="1" strokeDasharray="2 2" />
      <circle cx={100} cy={70} r={3.5} stroke={INK} strokeWidth="1.4" />
      <circle cx={108} cy={70} r={3.5} stroke={INK} strokeWidth="1.4" />
      <path d="M102 67 L114 52 M106 67 L96 52" stroke={INK} strokeWidth="1.6" />
    </>
  );
}

function DyeJars() {
  const hit = uniq(VALUES);
  const hitLines = map(hit, (j) => <path key={j} d={`M${4} ${20 + 33 - j * 11 - 5.5} H${8 + 44}`} stroke={GOLD} strokeWidth="1" opacity={0.8} />);
  const dyeJars = map(DYES, (dye, j) => {
    const cx = 66 + j * 18;
    const isOpen = includes(hit, j);
    const jarLid = isOpen ? (
      <ellipse cx={cx} cy={54} rx={7} ry={2.2} fill={dye} stroke={GOLD} strokeWidth="1.2" />
    ) : (
      <path d={`M${cx - 9} 52 H${cx + 9} M${cx} 52 V48`} stroke={INK} strokeWidth="2" />
    );
    return (
      <g key={dye}>
        <path d={`M${cx - 7} 54 Q${cx - 9} 74 ${cx} 76 Q${cx + 9} 74 ${cx + 7} 54 Z`} stroke={INK} strokeWidth="1.4" />
        {jarLid}
      </g>
    );
  });
  return (
    <>
      <Sheet x={8} y={20} cell={11} dots={graph} />
      {hitLines}
      {dyeJars}
    </>
  );
}

export function BatikPlotDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Pemidangan />)
    .with(2, () => <Waxed />)
    .with(3, () => <LightTest />)
    .with(4, () => <PracticeRack />)
    .with(5, () => <CutStrips />)
    .otherwise(() => <DyeJars />);
}
