import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const tint = (token: string, pct: number) => `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;

/** A small stupa outline standing on (x, y): square foot, bell and finial; `s` scales it. */
function Stupa({ x, y, s = 1, tone = "--ink-secondary" }: { readonly x: number; readonly y: number; readonly s?: number; readonly tone?: string }) {
  return (
    <g stroke={`var(${tone})`} strokeWidth="1.5">
      <rect x={x - 6 * s} y={y - 3 * s} width={12 * s} height={3 * s} fill={tint(tone, 18)} />
      <path d={`M${x - 5 * s} ${y - 3 * s} Q${x - 5 * s} ${y - 13 * s} ${x} ${y - 13 * s} Q${x + 5 * s} ${y - 13 * s} ${x + 5 * s} ${y - 3 * s}`} fill={tint(tone, 14)} />
      <path d={`M${x} ${y - 13 * s} V${y - 18 * s}`} stroke="var(--accent-gold)" />
    </g>
  );
}

const Head = ({ d, color }: { readonly d: string; readonly color: string }) => <path d={d} stroke={color} strokeWidth="1.8" strokeLinejoin="round" />;

function RingedStones() {
  const ringedStones = map([32, 60, 88], (x) => (
    <g key={x}>
      <Stupa x={x} y={66} s={1.2} />
      <path d={`M${x - 3} 44 C${x - 14} 24 ${x + 14} 24 ${x + 3} 44`} stroke="var(--accent-gold)" strokeWidth="1.8" />
      <Head d={`M${x} 42 L${x + 3} 45 L${x + 5} 41`} color="var(--accent-gold)" />
    </g>
  ));
  return (
    <>
      <path d="M14 66 H106" stroke="var(--ink-secondary)" strokeWidth="2" />
      {ringedStones}
    </>
  );
}

function ChainStairs() {
  const spots = [[24, 70], [60, 56], [96, 42]];
  const stupas = map(spots, ([x, y]) => <Stupa key={x} x={x} y={y - 6} />);
  return (
    <>
      <path d="M10 76 H38 V62 H74 V48 H110" stroke="var(--ink-secondary)" strokeWidth="1.8" fill={tint("--ink-secondary", 8)} />
      {stupas}
      <path d="M28 46 Q42 36 56 34 M64 32 Q78 24 92 20" stroke="var(--accent-secondary)" strokeWidth="1.8" />
      <Head d="M52 32 L56 34 L52 37" color="var(--accent-secondary)" />
      <Head d="M88 18 L92 20 L88 23" color="var(--accent-secondary)" />
      <path d="M24 44 Q50 2 94 16" stroke="var(--accent-gold)" strokeWidth="2.2" />
      <Head d="M89 12 L94 16 L89 19" color="var(--accent-gold)" />
    </>
  );
}

function OneWayGate() {
  return (
    <>
      <path d="M48 70 V40 L52 34 L56 40 V70 M64 70 V40 L68 34 L72 40 V70" stroke="var(--ink-secondary)" strokeWidth="1.8" fill={tint("--ink-secondary", 14)} />
      <Stupa x={20} y={70} />
      <Stupa x={100} y={62} />
      <path d="M100 62 V70" stroke="var(--ink-secondary)" />
      <path d="M24 48 Q60 14 96 40" stroke="var(--accent-secondary)" strokeWidth="2" />
      <Head d="M91 36 L96 40 L90 42" color="var(--accent-secondary)" />
      <path d="M96 48 Q60 82 24 56" stroke="var(--accent-gold)" strokeWidth="1.6" strokeDasharray="3 2.5" />
      <path d="M53 60 L67 74 M67 60 L53 74" stroke="var(--accent-primary)" strokeWidth="2.2" />
      <path d="M104 40 C116 28 116 50 105 46" stroke="var(--accent-gold)" strokeWidth="1.6" />
    </>
  );
}

function BranchTerrace() {
  const pts = [[60, 76], [30, 50], [90, 50], [60, 24]];
  const links = [[0, 1], [0, 2], [1, 3], [2, 3]];
  const branchLines = map(links, ([a, b]) => (
    <line key={`${a}-${b}`} x1={pts[a][0]} y1={pts[a][1] - 10} x2={pts[b][0]} y2={pts[b][1] + 2} stroke="var(--accent-secondary)" strokeWidth="1.8" />
  ));
  const stupas = map(pts, ([x, y]) => <Stupa key={`${x}-${y}`} x={x} y={y} />);
  return (
    <>
      {branchLines}
      <path d="M54 40 L66 52 M66 40 L54 52" stroke="var(--accent-primary)" strokeWidth="2" />
      {stupas}
    </>
  );
}

function SingleStair() {
  const spots = [[22, 74], [46, 60], [70, 46], [94, 32]];
  const stupas = map(spots, ([x, y]) => <Stupa key={x} x={x} y={y - 6} tone="--accent-secondary" />);
  return (
    <>
      <path d="M8 80 H34 V66 H58 V52 H82 V38 H112 V80 Z" stroke="var(--ink-secondary)" strokeWidth="1.8" fill={tint("--ink-secondary", 10)} />
      {stupas}
      <path d="M26 50 L42 38 M50 36 L66 24 M74 22 L90 10" stroke="var(--accent-secondary)" strokeWidth="1.8" />
      <Head d="M38 37 L42 38 L41 42" color="var(--accent-secondary)" />
      <Head d="M62 23 L66 24 L65 28" color="var(--accent-secondary)" />
      <Head d="M86 9 L90 10 L89 14" color="var(--accent-secondary)" />
    </>
  );
}

function SummitStupa() {
  const stupas = map([30, 44, 76, 90], (x) => <Stupa key={x} x={x} y={72} s={0.8} />);
  const haloRings = map([0, 1, 2], (i) => {
    const ringDash = i === 2 ? "2 2" : undefined;
    return (
      <ellipse key={i} cx={60} cy={22 - i * 7} rx={9 - i * 2} ry={2.6} stroke="var(--accent-gold)" strokeWidth="1.6" strokeDasharray={ringDash} />
    );
  });
  return (
    <>
      <path d="M16 78 H104 M24 78 V72 H96 V78" stroke="var(--ink-secondary)" strokeWidth="1.8" fill={tint("--ink-secondary", 10)} />
      {stupas}
      <Stupa x={60} y={72} s={2.2} tone="--accent-secondary" />
      {haloRings}
      <path d="M78 26 V8 M74 12 L78 7 L82 12" stroke="var(--accent-gold)" strokeWidth="1.6" />
    </>
  );
}

export function SteppedTerraceDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <RingedStones />)
    .with(2, () => <ChainStairs />)
    .with(3, () => <OneWayGate />)
    .with(4, () => <BranchTerrace />)
    .with(5, () => <SingleStair />)
    .otherwise(() => <SummitStupa />);
}
