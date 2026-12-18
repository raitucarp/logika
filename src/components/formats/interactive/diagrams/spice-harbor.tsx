import React from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const tint = (token: string, pct: number) => `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;

/** A small islet: sandy disc with a green hill, centred at (x, y). */
function Islet({ x, y, r = 9 }: { readonly x: number; readonly y: number; readonly r?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.62} stroke="var(--accent-gold)" strokeWidth="1.4" fill={tint("--accent-gold", 18)} />
      <path d={`M${x - r * 0.6} ${y} Q${x} ${y - r * 1.1} ${x + r * 0.6} ${y}`} stroke="var(--accent-secondary)" strokeWidth="1.6" fill={tint("--accent-secondary", 30)} />
    </g>
  );
}

const Head = ({ d, color }: { readonly d: string; readonly color: string }) => <path d={d} stroke={color} strokeWidth="1.8" strokeLinejoin="round" />;

const Waves = () => <path d="M8 76 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke={tint("--accent-secondary", 45)} strokeWidth="1.2" />;

function IsletCluster() {
  const seats = [[34, 28], [86, 28], [86, 58], [34, 58]];
  const islets = map(seats, ([x, y]) => <Islet key={`${x}-${y}`} x={x} y={y} />);
  return (
    <>
      <rect x="14" y="12" width="92" height="62" rx="8" strokeDasharray="4 3" stroke="var(--ink-secondary)" strokeWidth="1.2" />
      {islets}
      <Waves />
    </>
  );
}

function OneWayLane() {
  return (
    <>
      <Islet x={24} y={50} r={11} />
      <Islet x={96} y={50} r={11} />
      <path d="M36 44 Q60 22 84 44" stroke="var(--accent-primary)" strokeWidth="2" />
      <Head d="M78 40 L84 44 L77 46" color="var(--accent-primary)" />
      <path d="M56 33 h10 l-3 4 h-5 z M60 33 V24 l6 8" stroke="var(--ink-secondary)" strokeWidth="1.3" fill={tint("--accent-gold", 25)} />
      <Waves />
    </>
  );
}

function RoundTrip() {
  return (
    <>
      <Islet x={44} y={50} r={13} />
      <path d="M56 44 C88 18 104 52 70 58" stroke="var(--accent-secondary)" strokeWidth="2" />
      <Head d="M75 54 L70 58 L76 61" color="var(--accent-secondary)" />
      <Waves />
    </>
  );
}

function LonelyIslet() {
  return (
    <>
      <circle cx="60" cy="50" r="24" stroke="var(--accent-gold)" strokeWidth="1.4" strokeDasharray="3 3" />
      <Islet x={60} y={52} r={13} />
      <path d="M56 46 V24 h8 V46" stroke="var(--ink-secondary)" strokeWidth="1.5" fill={tint("--ink-secondary", 10)} />
      <path d="M54 24 L60 17 L66 24 Z" stroke="var(--accent-primary)" strokeWidth="1.5" fill={tint("--accent-primary", 30)} />
      <path d="M68 20 l10 -4 M68 23 l11 1" stroke="var(--accent-gold)" strokeWidth="1.4" />
      <Waves />
    </>
  );
}

function PairBoard() {
  const lit = ["1-1", "1-2", "1-3", "2-3"];
  const pairDots = map([1, 2, 3, 4], (r) =>
    map([1, 2, 3, 4], (c) => {
      const isOn = includes(lit, `${r}-${c}`);
      const dotStroke = isOn ? "var(--accent-primary)" : "var(--ink-secondary)";
      const dotFill = isOn ? "var(--accent-primary)" : "none";
      return (
        <circle key={`${r}-${c}`} cx={36 + c * 9.6} cy={8 + r * 9.6} r="3" stroke={dotStroke} strokeWidth="1.2" fill={dotFill} />
      );
    })
  );
  return (
    <>
      <rect x="36" y="8" width="48" height="48" rx="3" stroke="var(--accent-gold)" strokeWidth="1.8" fill={tint("--accent-gold", 8)} />
      <path d="M38 56 V78 M82 56 V78" stroke="var(--ink-secondary)" strokeWidth="2" />
      {pairDots}
    </>
  );
}

function MapScroll() {
  const portDots = map([[38, 34], [60, 34], [60, 54], [82, 34]], ([x, y]) => (
    <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" stroke="var(--accent-secondary)" strokeWidth="1.4" fill={tint("--accent-secondary", 30)} />
  ));
  return (
    <>
      <rect x="22" y="18" width="76" height="46" rx="2" stroke="var(--ink-secondary)" strokeWidth="1.4" fill={tint("--accent-gold", 12)} />
      <path d="M20 14 V68 M100 14 V68" stroke="var(--accent-gold)" strokeWidth="3.2" strokeLinecap="round" />
      {portDots}
      <path d="M43 34 H54 M42 37 L56 51 M60 39 V48 M35 30 C30 20 46 20 41 30" stroke="var(--accent-primary)" strokeWidth="1.4" />
      <Head d="M52 32 L55 34 L52 36" color="var(--accent-primary)" />
    </>
  );
}

export function SpiceHarborDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <IsletCluster />)
    .with(2, () => <OneWayLane />)
    .with(3, () => <RoundTrip />)
    .with(4, () => <LonelyIslet />)
    .with(5, () => <PairBoard />)
    .otherwise(() => <MapScroll />);
}
