import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const tint = (token: string, pct: number) => `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;

/** A small warung outline (counter + awning) standing on the baseline at (x, 64). */
function Warung({ x, tone }: { readonly x: number; readonly tone: string }) {
  return (
    <g>
      <path d={`M${x - 13} 46 L${x} 34 L${x + 13} 46 Z`} stroke={`var(${tone})`} strokeWidth="1.8" fill={tint(tone, 22)} />
      <path d={`M${x - 10} 46 V64 M${x + 10} 46 V64`} stroke="var(--ink-secondary)" strokeWidth="1.4" />
      <rect x={x - 11} y="55" width="22" height="9" rx="1.5" stroke="var(--ink-secondary)" strokeWidth="1.4" fill={tint("--accent-gold", 12)} />
    </g>
  );
}

const Head = ({ d, color }: { readonly d: string; readonly color: string }) => <path d={d} stroke={color} strokeWidth="1.8" strokeLinejoin="round" />;

function LoopStalls() {
  return (
    <>
      <Warung x={38} tone="--accent-secondary" />
      <Warung x={82} tone="--accent-primary" />
      <path d="M33 34 C20 12 56 12 43 32" stroke="var(--accent-secondary)" strokeWidth="2" />
      <Head d="M40 29 L43 33 L45 28" color="var(--accent-secondary)" />
      <path d="M76 20 L88 32 M88 20 L76 32" stroke="var(--accent-primary)" strokeWidth="1.6" strokeDasharray="2.5 2" />
    </>
  );
}

function TwoWayBridge() {
  return (
    <>
      <Warung x={28} tone="--accent-gold" />
      <Warung x={92} tone="--accent-secondary" />
      <path d="M32 32 Q60 6 88 32" stroke="var(--accent-primary)" strokeWidth="2" />
      <Head d="M83 28 L88 32 L82 33" color="var(--accent-primary)" />
      <path d="M88 38 Q60 22 32 38" stroke="var(--accent-secondary)" strokeWidth="2" />
      <Head d="M37 34 L32 38 L38 39" color="var(--accent-secondary)" />
    </>
  );
}

function OneWayGate() {
  return (
    <>
      <path d="M52 66 V30 L56 24 L60 30 V66 M64 66 V30 L68 24 L72 30 V66" stroke="var(--accent-gold)" strokeWidth="1.8" fill={tint("--accent-gold", 14)} />
      <circle cx="20" cy="46" r="5" fill="var(--accent-secondary)" stroke="none" />
      <circle cx="100" cy="46" r="5" fill="var(--accent-secondary)" stroke="none" />
      <path d="M26 40 Q60 16 94 40" stroke="var(--accent-primary)" strokeWidth="2" />
      <Head d="M89 36 L94 40 L88 42" color="var(--accent-primary)" />
      <path d="M94 54 Q60 74 26 54" stroke="var(--accent-gold)" strokeWidth="1.6" strokeDasharray="3 2.5" />
      <path d="M55 58 L69 72 M69 58 L55 72" stroke="var(--accent-primary)" strokeWidth="2.2" />
      <path d="M104 41 C116 30 116 52 105 50" stroke="var(--accent-secondary)" strokeWidth="1.6" />
    </>
  );
}

function ChainShortcut() {
  const pts = [[22, 62], [60, 30], [98, 62]];
  const chainKnots = map(pts, ([x, y]) => (
    <circle key={x} cx={x} cy={y} r="5" fill={tint("--accent-secondary", 30)} stroke="var(--accent-secondary)" strokeWidth="1.6" />
  ));
  return (
    <>
      <path d="M26 58 L55 34 M65 34 L94 58" stroke="var(--accent-secondary)" strokeWidth="2" />
      <Head d="M50 35 L55 34 L54 39" color="var(--accent-secondary)" />
      <Head d="M89 57 L94 58 L93 53" color="var(--accent-secondary)" />
      <path d="M28 66 Q60 80 92 66" stroke="var(--accent-gold)" strokeWidth="2.4" />
      <Head d="M87 65 L92 66 L89 70" color="var(--accent-gold)" />
      {chainKnots}
    </>
  );
}

function LanternWeb() {
  const pts = [[32, 22], [88, 22], [88, 62], [32, 62]];
  const links = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]];
  const webLines = map(links, ([a, b]) => {
    const lineStroke = a + b === 2 || a + b === 4 ? "var(--accent-gold)" : "var(--accent-secondary)";
    return (
      <line key={`${a}-${b}`} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={lineStroke} strokeWidth="1.7" />
    );
  });
  const lanterns = map(pts, ([x, y]) => (
    <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill={tint("--accent-gold", 40)} stroke="var(--accent-gold)" strokeWidth="1.6" />
  ));
  return (
    <>
      {webLines}
      {lanterns}
    </>
  );
}

function BadgeBoard() {
  const slots = [[33, 30], [51, 30], [69, 30], [87, 30], [42, 50], [60, 50], [78, 50]];
  const tones = ["--accent-secondary", "--accent-secondary", "--accent-gold", "--accent-primary", "--accent-gold", "--ink-secondary", "--accent-primary"];
  const badges = map(slots, ([x, y], i) => (
    <circle key={i} cx={x} cy={y} r="6.5" stroke={`var(${tones[i]})`} strokeWidth="1.8" fill={tint(tones[i], 26)} />
  ));
  return (
    <>
      <path d="M20 76 V16 M100 76 V16" stroke="var(--ink-secondary)" strokeWidth="2" />
      <rect x="22" y="18" width="76" height="44" rx="4" stroke="var(--accent-gold)" strokeWidth="1.8" fill={tint("--accent-gold", 8)} />
      <path d="M16 18 L60 6 L104 18" stroke="var(--accent-primary)" strokeWidth="1.8" />
      {badges}
    </>
  );
}

export function SevenBadgesDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <LoopStalls />)
    .with(2, () => <TwoWayBridge />)
    .with(3, () => <OneWayGate />)
    .with(4, () => <ChainShortcut />)
    .with(5, () => <LanternWeb />)
    .otherwise(() => <BadgeBoard />);
}
