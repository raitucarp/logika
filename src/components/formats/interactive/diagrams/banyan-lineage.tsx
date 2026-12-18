import React from "react";
import { map, times } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const tint = (token: string, pct: number) => `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;

/** A knot on the banyan: a small filled circle; `tone` is a theme token. */
function Knot({ x, y, r = 4, tone = "--ink-secondary" }: { readonly x: number; readonly y: number; readonly r?: number; readonly tone?: string }) {
  return <circle cx={x} cy={y} r={r} stroke={`var(${tone})`} strokeWidth="1.6" fill={tint(tone, 30)} />;
}

const Twig = ({ d, tone = "--ink-secondary", w = 1.8, dash }: { readonly d: string; readonly tone?: string; readonly w?: number; readonly dash?: string }) => (
  <path d={d} stroke={`var(${tone})`} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
);

/** Ground line with a few aerial roots hanging beside the trunk. */
function Ground() {
  const rootTwigs = map([44, 50, 70, 76], (x) => <Twig key={x} d={`M${x} 62 V78`} w={0.9} dash="2 2" />);
  return (
    <>
      <path d="M8 78 H112" stroke="var(--ink-secondary)" strokeWidth="1.6" />
      {rootTwigs}
    </>
  );
}

function RootKnot() {
  const rootKnots = map([[30, 22], [60, 14], [90, 22]], ([x, y]) => (
    <g key={x}>
      <Twig d={`M60 48 Q${(60 + x) / 2} ${y + 18} ${x} ${y + 5}`} tone="--accent-gold" w={1.2} dash="3 2.5" />
      <Knot x={x} y={y} r={3.2} />
    </g>
  ));
  return (
    <>
      <Ground />
      <path d="M52 78 Q56 66 56 58 H64 Q64 66 68 78 Z" stroke="var(--ink-secondary)" strokeWidth="1.6" fill={tint("--ink-secondary", 14)} />
      <Knot x={60} y={54} r={6} tone="--accent-gold" />
      {rootKnots}
    </>
  );
}

function AncestorTrunk() {
  const ys = [70, 50, 30, 12];
  const ancestorKnots = map(ys, (y, i) => {
    const knotTone = i < 3 ? "--accent-secondary" : "--ink-secondary";
    return <Knot key={y} x={60} y={y} r={4.5} tone={knotTone} />;
  });
  return (
    <>
      <Ground />
      <Twig d="M60 76 V12" w={4} />
      {ancestorKnots}
      <Twig d="M60 50 Q76 44 88 36 M60 30 Q44 24 32 18" w={1.4} />
      <Knot x={88} y={36} r={3} />
      <Knot x={32} y={18} r={3} />
      <path d="M74 72 H82 V28 H74" stroke="var(--accent-secondary)" strokeWidth="1.4" />
    </>
  );
}

function ThreeSuccessors() {
  const successors = map([28, 60, 92], (x) => (
    <g key={x}>
      <Twig d={`M60 44 Q${(60 + x) / 2} 30 ${x} 20`} tone="--accent-gold" />
      <Knot x={x} y={16} r={4.5} tone="--accent-gold" />
    </g>
  ));
  return (
    <>
      <Twig d="M60 80 V52" w={3.4} />
      <Knot x={60} y={50} r={6} tone="--accent-secondary" />
      {successors}
      <path d="M40 34 L48 42 M48 34 L40 42" stroke="var(--accent-primary)" strokeWidth="1.4" opacity={0.7} />
      <circle cx={44} cy={38} r={2} stroke="var(--accent-primary)" strokeDasharray="1.5 1.5" />
    </>
  );
}

function OneParent() {
  return (
    <>
      <Twig d="M20 70 Q40 30 60 26" w={3} />
      <Twig d="M100 70 Q90 40 74 34" w={3} />
      <Knot x={20} y={72} r={4} />
      <Knot x={100} y={72} r={4} />
      <Twig d="M60 26 V56" tone="--accent-secondary" w={2.2} />
      <Knot x={60} y={60} r={5.5} tone="--accent-secondary" />
      <Twig d="M74 34 Q70 50 64 58" tone="--accent-gold" w={1.4} dash="3 2.5" />
      <path d="M64 40 L76 52 M76 40 L64 52" stroke="var(--accent-primary)" strokeWidth="2.2" />
    </>
  );
}

function BranchRibbon() {
  const tips = [[22, 14], [48, 10], [74, 12], [100, 18]];
  const ribbonTips = map(tips, ([x, y], i) => {
    const tipFill = tint("--accent-gold", i === 3 ? 60 : 22);
    return (
      <g key={x}>
        <rect x={x - 3.5} y={y - 6} width={7} height={8} rx={2} stroke="var(--accent-gold)" strokeWidth="1.3" fill={tipFill} />
      </g>
    );
  });
  return (
    <>
      <Ground />
      <Twig d="M60 78 V54 M60 54 Q40 40 30 26 M60 54 Q62 36 74 22 M30 26 L22 18 M30 26 L48 14 M74 22 L100 22" w={2} />
      <Twig d="M60 78 V54 Q62 36 74 22 L100 22" tone="--accent-gold" w={3.4} />
      {ribbonTips}
    </>
  );
}

function EndlessBinary() {
  const forks = times(4, (k) => ({ y: 74 - k * 17, half: 34 / 2 ** k }));
  const forkTwigs = map(forks, (f, k) => {
    const sprigPath = `M60 ${f.y} L${60 + (k % 2 ? -1 : 1) * f.half * 0.15} ${f.y - 17}`;
    return (
      <g key={k}>
        <Twig d={`M60 ${f.y} L${60 - f.half} ${f.y - 14} M60 ${f.y} L${60 + f.half} ${f.y - 14}`} w={1.4} />
        <Twig d={sprigPath} tone="--accent-gold" w={2.6} />
        <Knot x={60} y={f.y} r={3.2 - k * 0.4} tone="--accent-gold" />
      </g>
    );
  });
  return (
    <>
      <path d="M8 80 H112" stroke="var(--ink-secondary)" strokeWidth="1.6" />
      {forkTwigs}
      <path d="M60 8 V2 M56 6 L60 1 L64 6" stroke="var(--accent-gold)" strokeWidth="1.4" />
      <text x={86} y={14} fontSize="11" fill="var(--accent-gold)" stroke="none">∞</text>
    </>
  );
}

export function BanyanLineageDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <RootKnot />)
    .with(2, () => <AncestorTrunk />)
    .with(3, () => <ThreeSuccessors />)
    .with(4, () => <OneParent />)
    .with(5, () => <BranchRibbon />)
    .otherwise(() => <EndlessBinary />);
}
