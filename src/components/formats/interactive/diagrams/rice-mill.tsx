import React from "react";
import { map, round, times } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

type Pt = [number, number];
const TEAL = "var(--accent-secondary)";
const CORAL = "var(--accent-primary)";
const GOLD = "var(--accent-gold)";
const INK = "var(--ink-secondary)";

/** A sack of padi seen from the front: a round body with a tied neck. */
function Sack({ at: [x, y] }: { readonly at: Pt }) {
  return (
    <g>
      <path d={`M${x - 6} ${y} Q${x - 8} ${y - 10} ${x - 2} ${y - 13} L${x + 2} ${y - 13} Q${x + 8} ${y - 10} ${x + 6} ${y} Z`} stroke={INK} strokeWidth="1.6" fill="color-mix(in srgb, var(--accent-gold) 22%, transparent)" />
      <path d={`M${x - 2.5} ${y - 13} L${x} ${y - 16} L${x + 2.5} ${y - 13}`} stroke={INK} strokeWidth="1.4" />
    </g>
  );
}

/** A bakul seen from the front: a basket wider at the rim; `isFull` heaps rice in it. */
function Bakul({ at: [x, y], isFull = false }: { readonly at: Pt; readonly isFull?: boolean }) {
  const riceHeap = isFull ? <path d={`M${x - 7} ${y - 10} Q${x} ${y - 17} ${x + 7} ${y - 10}`} fill={GOLD} stroke="none" /> : null;
  return (
    <g>
      {riceHeap}
      <path d={`M${x - 8} ${y - 10} L${x - 5} ${y} H${x + 5} L${x + 8} ${y - 10} Z`} stroke={INK} strokeWidth="1.6" />
      <path d={`M${x - 6.5} ${y - 5} H${x + 6.5}`} stroke={INK} strokeWidth="0.8" />
    </g>
  );
}

/** A chute from a sack (above) to a bakul (below). */
function Chute({ p, q, color = TEAL, isDashed = false }: { readonly p: Pt; readonly q: Pt; readonly color?: string; readonly isDashed?: boolean }) {
  const chuteDash = isDashed ? "3 2.5" : undefined;
  return <path d={`M${p[0]} ${p[1]} C${p[0]} ${p[1] + 14} ${q[0]} ${q[1] - 16} ${q[0]} ${q[1]}`} stroke={color} strokeWidth="2.2" strokeDasharray={chuteDash} />;
}

function Wheel() {
  const [cx, cy, r] = [40, 40, 22];
  const spokes = times(6, (i) => {
    const a = (i * Math.PI) / 3;
    return <path key={i} d={`M${cx} ${cy} L${round(cx + Math.cos(a) * (r + 5), 2)} ${round(cy + Math.sin(a) * (r + 5), 2)}`} stroke={INK} strokeWidth="1.6" />;
  });
  return (
    <>
      <path d="M4 66 Q22 62 40 66 T76 66" stroke={TEAL} strokeWidth="1.8" />
      <circle cx={cx} cy={cy} r={r} stroke={INK} strokeWidth="2" />
      {spokes}
      <rect x={70} y={28} width={34} height={34} stroke={INK} strokeWidth="1.8" fill="color-mix(in srgb, var(--ink-secondary) 14%, transparent)" />
      <path d="M66 28 L87 12 L108 28" stroke={INK} strokeWidth="1.8" />
      <path d="M87 4 V18 M83 14 L87 18 L91 14" stroke={GOLD} strokeWidth="1.8" />
      <path d="M104 52 H116 M112 48 L116 52 L112 56" stroke={GOLD} strokeWidth="1.8" />
    </>
  );
}

const SACKS: Pt[] = [[22, 30], [48, 30], [74, 30], [100, 30]];
const BAKULS: Pt[] = [[16, 74], [38, 74], [60, 74], [82, 74], [104, 74]];

function Rack() {
  const sacks = map(SACKS, (p) => <Sack key={p[0]} at={p} />);
  return (
    <>
      <path d="M8 32 H112 M12 32 V76 M108 32 V76 M6 76 H114" stroke={INK} strokeWidth="2" />
      {sacks}
    </>
  );
}

function BakulRow() {
  const bakuls = map(BAKULS, (p) => <Bakul key={p[0]} at={p} />);
  return (
    <>
      <path d="M4 76 H116" stroke={INK} strokeWidth="2" />
      {bakuls}
    </>
  );
}

function Chutes() {
  const low: Pt[] = [[26, 76], [60, 76], [94, 76]];
  const sacks = map(SACKS, (p) => <Sack key={p[0]} at={[p[0], 22]} />);
  const fullBakuls = map(low, (p) => <Bakul key={p[0]} at={p} isFull />);
  return (
    <>
      <path d="M8 24 H112 M4 78 H116" stroke={INK} strokeWidth="2" />
      {sacks}
      {fullBakuls}
      <Chute p={[22, 26]} q={[60, 64]} />
      <Chute p={[48, 26]} q={[60, 64]} />
      <Chute p={[74, 26]} q={[26, 64]} />
      <Chute p={[100, 26]} q={[94, 64]} />
      <Chute p={[74, 26]} q={[114, 70]} color={CORAL} isDashed />
      <path d="M100 52 L108 60 M108 52 L100 60" stroke={CORAL} strokeWidth="2" />
    </>
  );
}

function RangeRope() {
  const bakuls = map(BAKULS, (p, i) => {
    const isInRange = i > 0 && i < 4;
    return <Bakul key={p[0]} at={p} isFull={isInRange} />;
  });
  return (
    <>
      <path d="M4 76 H116" stroke={INK} strokeWidth="2" />
      {bakuls}
      <rect x={27} y={50} width={66} height={32} rx={14} stroke={GOLD} strokeWidth="2" strokeDasharray="4 3" />
      <path d="M8 40 H112" stroke={INK} strokeWidth="1.2" strokeDasharray="2 3" />
    </>
  );
}

function ParityGate() {
  return (
    <>
      <path d="M4 78 H116" stroke={INK} strokeWidth="2" />
      <Sack at={[60, 20]} />
      <path d="M60 22 V40" stroke={TEAL} strokeWidth="2.2" />
      <rect x={52} y={38} width={16} height={8} stroke={INK} strokeWidth="1.6" />
      <path d="M58 40 L64 32" stroke={GOLD} strokeWidth="2.2" />
      <Chute p={[54, 46]} q={[28, 66]} />
      <Chute p={[66, 46]} q={[92, 66]} color={CORAL} />
      <Bakul at={[28, 78]} isFull />
      <Bakul at={[92, 78]} />
      <circle cx={10} cy={56} r={2.6} fill={TEAL} stroke="none" />
      <circle cx={10} cy={64} r={2.6} fill={TEAL} stroke="none" />
      <circle cx={110} cy={60} r={2.6} fill={CORAL} stroke="none" />
    </>
  );
}

export function RiceMillDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Wheel />)
    .with(2, () => <Rack />)
    .with(3, () => <BakulRow />)
    .with(4, () => <Chutes />)
    .with(5, () => <RangeRope />)
    .otherwise(() => <ParityGate />);
}
