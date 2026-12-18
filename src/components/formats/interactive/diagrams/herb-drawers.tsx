import React from "react";
import { flatMap, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { decode, tripleCode, zigzag } from "@/components/formats/labs/pai-math";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 16%, transparent)";
const SIZE = 5;
const CELL = 13;
const X0 = 10;
const Y0 = 12;
/** The drawer Bu Darmi names in the running example, ⟨1, 2⟩, and its four inner compartments. */
const PICK = { n: 1, m: 2 };
const COMPARTMENTS = 4;

const cx = (m: number) => round(X0 + m * CELL + CELL / 2, 2);
const cy = (n: number) => round(Y0 + n * CELL + CELL / 2, 2);
const cells = flatMap(range(SIZE), (n) => map(range(SIZE), (m) => ({ n, m })));

function Num({ x, y, v, color = INK, size = 4.6 }: { readonly x: number; readonly y: number; readonly v: number | string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

/** The teak carcass: an outer frame, shelves, and row (left) and column (top) numbers. */
function Carcass() {
  const gridLines = map(range(1, SIZE), (i) => <path key={i} d={`M${X0} ${Y0 + i * CELL} H${X0 + SIZE * CELL} M${X0 + i * CELL} ${Y0} V${Y0 + SIZE * CELL}`} stroke={INK} strokeWidth="0.6" opacity={0.6} />);
  const axisNumbers = map(range(SIZE), (i) => <g key={`a${i}`}><Num x={X0 - 5} y={cy(i) + 1.6} v={i} size={4} /><Num x={cx(i)} y={Y0 - 4} v={i} size={4} /></g>);
  return (
    <>
      <rect x={X0 - 2} y={Y0 - 2} width={SIZE * CELL + 4} height={SIZE * CELL + 4} rx={1.5} fill={WOOD} stroke={INK} strokeWidth="1.6" />
      {gridLines}
      {axisNumbers}
    </>
  );
}

/** Drawer fronts with a pull each; `label` paints a number on a front, `tone` colours it. */
function Drawers({ label, tone }: { readonly label?: (n: number, m: number) => number | null; readonly tone?: (n: number, m: number) => string | null }) {
  const drawers = map(cells, ({ n, m }) => {
    const v = label?.(n, m) ?? null;
    const fill = tone?.(n, m) ?? "none";
    const fillOpacity = fill === "none" ? 0 : 0.55;
    const drawerLabel = v !== null ? <Num x={cx(m)} y={cy(n) + 1.4} v={v} /> : null;
    return (
      <g key={`${n}-${m}`}>
        <rect x={X0 + m * CELL + 1} y={Y0 + n * CELL + 1} width={CELL - 2} height={CELL - 2} rx={1} fill={fill} fillOpacity={fillOpacity} stroke={INK} strokeWidth="0.9" />
        <path d={`M${cx(m) - 1.6} ${cy(n) + 3.6} H${cx(m) + 1.6}`} stroke={INK} strokeWidth="0.9" />
        {drawerLabel}
      </g>
    );
  });
  return <>{drawers}</>;
}

/** The red counting thread through the codes 0 … 14 (all five short diagonals). */
function Thread() {
  const pts = map(range((SIZE * (SIZE + 1)) / 2), (c) => decode(c));
  const threadPath = map(pts, ({ n, m }, i) => `${i === 0 ? "M" : "L"}${cx(m)} ${cy(n) - 2}`).join(" ");
  return <path d={threadPath} stroke={RED} strokeWidth="1.2" strokeLinejoin="round" />;
}

/** The ledger and the abacus on the counter, right of the cabinet. */
function LedgerAndAbacus() {
  const ledgerLines = map(range(4), (i) => <path key={i} d={`M85 ${26 + i * 4.5} H95 M101 ${26 + i * 4.5} H111`} stroke={INK} strokeWidth="0.5" opacity={0.6} />);
  const abacusRods = map(range(5), (i) => <path key={`r${i}`} d={`M${86 + i * 6} 56 V72`} stroke={INK} strokeWidth="0.5" />);
  const abacusBeads = map(range(5), (i) => {
    const beadY = i % 2 ? 58 : 66;
    return <circle key={`b${i}`} cx={86 + i * 6} cy={beadY} r={1.5} fill={GOLD} stroke="none" />;
  });
  return (
    <>
      <path d="M82 22 L98 19 L114 22 V46 L98 43 L82 46 Z M98 19 V43" stroke={INK} strokeWidth="1.2" />
      {ledgerLines}
      <rect x={82} y={54} width={32} height={20} rx={1.5} stroke={INK} strokeWidth="1.2" />
      {abacusRods}
      <path d="M82 60 H114" stroke={INK} strokeWidth="0.8" />
      {abacusBeads}
    </>
  );
}

/** Drawer ⟨1, 2⟩ pulled onto the counter with its four compartments, each carrying g(g(1, 2), k). */
function CompartmentDrawer() {
  const dividers = map(range(1, COMPARTMENTS), (k) => <path key={k} d={`M${80 + k * 9} 34 V52`} stroke={INK} strokeWidth="0.9" />);
  const codeLabels = map(range(COMPARTMENTS), (k) => <Num key={`c${k}`} x={84.5 + k * 9} y={45} v={tripleCode(PICK, k)} color={TEAL} size={4.2} />);
  const indexLabels = map(range(COMPARTMENTS), (k) => <Num key={`k${k}`} x={84.5 + k * 9} y={58} v={`k=${k}`} size={3.6} />);
  return (
    <>
      <rect x={80} y={34} width={36} height={18} rx={1.5} fill={WOOD} stroke={INK} strokeWidth="1.4" />
      {dividers}
      {codeLabels}
      {indexLabels}
      <path d={`M${cx(PICK.m) + 5} ${cy(PICK.n)} Q76 22 80 34`} stroke={GOLD} strokeWidth="1" strokeDasharray="2 1.5" />
    </>
  );
}

const pickTone = (n: number, m: number) => (n === PICK.n && m === PICK.m ? GOLD : null);
const topRowTone = (n: number) => (n === 0 ? GOLD : null);
const codeLabel = (n: number, m: number) => zigzag({ n, m });
const topRowLabel = (n: number, m: number) => (n === 0 ? zigzag({ n, m }) : null);
/** Only the codes the red thread runs through, 0 … 14. */
const threadedLabel = (n: number, m: number) => (zigzag({ n, m }) < 15 ? zigzag({ n, m }) : null);

export function HerbDrawersDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Carcass />)
    .with(2, () => <><Carcass /><Drawers /></>)
    .with(3, () => <><Carcass /><Drawers label={topRowLabel} tone={topRowTone} /></>)
    .with(4, () => <><Carcass /><Drawers label={threadedLabel} /><Thread /></>)
    .with(5, () => <><Carcass /><Drawers label={codeLabel} tone={pickTone} /><LedgerAndAbacus /></>)
    .otherwise(() => <><Carcass /><Drawers label={codeLabel} tone={pickTone} /><CompartmentDrawer /></>);
}
