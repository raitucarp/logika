import React from "react";
import { flatMap, get, range, times } from "lodash-es";
import { match } from "ts-pattern";
import assembly3dCopy from "@/data/copy/assembly3d.json";
import type { DiagramStepProps } from "./diagram-step";

const tint = (token: string, pct: number) => `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;
const STEP_X = [26, 48, 70, 92];
const STEP_TOP = [62, 52, 42, 32];

function OrderStair() {
  const stairBlocks = STEP_X.map((x, i) => (
    <rect key={x} x={x - 10} y={STEP_TOP[i]} width="20" height={72 - STEP_TOP[i]} rx="2" stroke="var(--ink-secondary)" strokeWidth="1.5" fill={tint("--accent-gold", 12)} />
  ));
  const stepArcs = flatMap(range(4), (n) =>
    range(n + 1, 4).map((m) => (
      <path key={`${n}-${m}`} d={`M${STEP_X[n]} ${STEP_TOP[n] - 4} Q${(STEP_X[n] + STEP_X[m]) / 2} ${STEP_TOP[m] - 8 - (m - n) * 5} ${STEP_X[m]} ${STEP_TOP[m] - 4}`} stroke="var(--accent-gold)" strokeWidth="1.2" />
    ))
  );
  const stepDots = STEP_X.map((x, i) => (
    <circle key={`b-${x}`} cx={x} cy={STEP_TOP[i] - 4} r="3.2" fill="var(--accent-secondary)" stroke="none" />
  ));
  return (
    <>
      {stairBlocks}
      {stepArcs}
      {stepDots}
    </>
  );
}

function Chest({ x, lone, tone }: { readonly x: number; readonly lone: string; readonly tone: string }) {
  return (
    <>
      <rect x={x} y="30" width="42" height="34" rx="4" stroke={`var(${tone})`} strokeWidth="2" fill={tint(tone, 10)} />
      <rect x={x + 5} y="38" width="11" height="12" rx="2" stroke="var(--ink-secondary)" strokeWidth="1.3" />
      <circle cx={x + 10.5} cy="44" r="3" fill={lone} stroke="none" />
      <rect x={x + 19} y="38" width="18" height="12" rx="2" stroke="var(--ink-secondary)" strokeWidth="1.3" />
      <circle cx={x + 24} cy="44" r="3" fill="var(--ink-primary)" stroke="none" />
      <circle cx={x + 32} cy="44" r="3" fill="var(--accent-gold)" stroke="none" />
    </>
  );
}

function TwinChests() {
  return (
    <>
      <Chest x={10} lone="var(--ink-primary)" tone="--accent-primary" />
      <Chest x={68} lone="var(--accent-gold)" tone="--accent-secondary" />
      <path d="M55 43 H65 M55 49 H65 M63 38 L57 54" stroke="var(--accent-primary)" strokeWidth="1.6" />
    </>
  );
}

function SelfBasket() {
  const baskets = times(3, (i) => {
    const k = Math.pow(0.55, i);
    const w = 70 * k;
    const h = 48 * k;
    const top = 72 - h;
    const basketStroke = i === 0 ? "var(--accent-gold)" : "var(--accent-primary)";
    const basketFill = i === 0 ? tint("--accent-gold", 12) : "none";
    return (
      <path key={i} d={`M${60 - w / 2} ${top} L${60 - w / 2.6} 72 H${60 + w / 2.6} L${60 + w / 2} ${top} Z`} stroke={basketStroke} strokeWidth={2 - i * 0.4} fill={basketFill} />
    );
  });
  const basketTags = [34, 82].map((x) => (
    <g key={x}>
      <circle cx={x - 4} cy="40" r="3" fill="var(--accent-secondary)" stroke="none" />
      <path d={`M${x - 1} 40 H${x + 1}`} stroke="var(--accent-gold)" strokeWidth="1.4" />
      <circle cx={x + 4} cy="40" r="3" fill="var(--accent-primary)" stroke="none" />
    </g>
  ));
  return (
    <>
      {baskets}
      {basketTags}
    </>
  );
}

function NameBoards() {
  const glyphs: string[] = get(assembly3dCopy, ["boardGlyphs", "three-objections"], []);
  const boards = [22, 60, 98].map((x, i) => ({ x, glyph: glyphs[i] ?? "" }));
  const nameBoards = boards.map((b, i) => {
    const boardStroke = i === 1 ? "var(--accent-gold)" : "var(--accent-secondary)";
    const boardFill = tint(i === 1 ? "--accent-gold" : "--accent-secondary", 12);
    const labelSize = i === 0 ? 8 : 11;
    return (
      <g key={b.x}>
        <path d={`M${b.x} 54 V74`} stroke="var(--ink-secondary)" strokeWidth="1.5" />
        <rect x={b.x - 15} y="36" width="30" height="20" rx="3" stroke={boardStroke} strokeWidth="1.8" fill={boardFill} />
        <text x={b.x} y="50" textAnchor="middle" fill="var(--ink-primary)" fontSize={labelSize} fontWeight="bold" stroke="none">{b.glyph}</text>
      </g>
    );
  });
  return (
    <>
      <path d="M22 34 Q60 6 98 34" stroke="var(--accent-gold)" strokeWidth="2" />
      {nameBoards}
    </>
  );
}

function AgreementGong() {
  return (
    <>
      <path d="M32 74 V16 M88 74 V16 M28 16 H92" stroke="var(--ink-secondary)" strokeWidth="2.2" />
      <path d="M50 16 V26 M70 16 V26" stroke="var(--accent-gold)" strokeWidth="1.3" />
      <circle cx="60" cy="44" r="18" stroke="var(--accent-gold)" strokeWidth="2.2" fill={tint("--accent-gold", 16)} />
      <circle cx="60" cy="44" r="6" fill="var(--accent-gold)" stroke="none" />
      <path d="M90 66 L104 48" stroke="var(--accent-primary)" strokeWidth="2" />
      <circle cx="105" cy="46" r="4" fill="var(--accent-primary)" stroke="none" />
    </>
  );
}

export function ThreeObjectionsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <OrderStair />)
    .with(2, () => <TwinChests />)
    .with(3, () => <SelfBasket />)
    .with(4, () => <NameBoards />)
    .otherwise(() => <AgreementGong />);
}
