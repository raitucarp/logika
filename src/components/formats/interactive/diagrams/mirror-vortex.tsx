import React from "react";
import { times } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const tint = (token: string, pct: number) => `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;

function NestedShelf() {
  return (
    <>
      <rect x="18" y="14" width="84" height="56" rx="6" stroke="var(--accent-secondary)" strokeWidth="2" fill={tint("--accent-secondary", 8)} />
      <rect x="28" y="26" width="30" height="32" rx="4" stroke="var(--accent-gold)" strokeWidth="1.8" fill={tint("--accent-gold", 14)} />
      <rect x="35" y="35" width="16" height="14" rx="3" stroke="var(--accent-primary)" strokeWidth="1.6" />
      <circle cx="78" cy="34" r="5" fill="var(--accent-primary)" stroke="none" />
      <circle cx="88" cy="50" r="5" fill="var(--accent-gold)" stroke="none" />
    </>
  );
}

function SelfMirror() {
  const mirrors = times(4, (i) => {
    const mirrorStroke = i % 2 === 0 ? "var(--accent-secondary)" : "var(--accent-gold)";
    const mirrorFill = i === 0 ? tint("--accent-secondary", 10) : "none";
    return (
      <ellipse key={i} cx="60" cy="40" rx={26 * Math.pow(0.7, i)} ry={30 * Math.pow(0.7, i)} stroke={mirrorStroke} strokeWidth={2.1 - i * 0.3} fill={mirrorFill} />
    );
  });
  return (
    <>
      {mirrors}
      <path d="M60 70 V78 M50 78 H70" stroke="var(--ink-secondary)" strokeWidth="1.6" />
      <text x="96" y="30" fill="var(--accent-primary)" fontSize="16" fontWeight="bold" stroke="none">?</text>
    </>
  );
}

function SieveGate() {
  return (
    <>
      <path d="M52 70 V24 L56 18 L60 24 V70 M64 70 V24 L68 18 L72 24 V70" stroke="var(--accent-gold)" strokeWidth="1.9" fill={tint("--accent-gold", 16)} />
      <circle cx="22" cy="36" r="5" fill="var(--accent-secondary)" stroke="none" />
      <circle cx="98" cy="36" r="5" fill="var(--accent-secondary)" stroke="none" />
      <path d="M30 36 H90 M85 32 L90 36 L85 40" stroke="var(--accent-secondary)" strokeWidth="1.6" />
      <circle cx="26" cy="58" r="5" fill="var(--accent-primary)" stroke="none" />
      <path d="M33 58 Q46 50 48 58 Q46 66 36 64" stroke="var(--accent-primary)" strokeWidth="1.5" strokeDasharray="3 2" />
    </>
  );
}

function TwinMirrors() {
  return (
    <>
      <rect x="12" y="14" width="6" height="56" rx="2" stroke="var(--ink-secondary)" strokeWidth="1.6" fill={tint("--accent-secondary", 20)} />
      <rect x="102" y="14" width="6" height="56" rx="2" stroke="var(--ink-secondary)" strokeWidth="1.6" fill={tint("--accent-secondary", 20)} />
      <circle cx="60" cy="42" r="18" stroke="var(--accent-gold)" strokeWidth="2.2" />
      <circle cx="60" cy="42" r="5" fill="var(--accent-secondary)" stroke="none" />
      <circle cx="88" cy="42" r="5" fill="var(--accent-primary)" stroke="none" />
      <path d="M66 36 Q76 28 84 36 M82 48 Q72 56 64 48" stroke="var(--accent-primary)" strokeWidth="1.5" />
      <path d="M81 33 L84 36 L80 37 M67 51 L64 48 L68 47" stroke="var(--accent-primary)" strokeWidth="1.5" />
    </>
  );
}

function FencedHarbor() {
  return (
    <>
      <circle cx="46" cy="42" r="26" stroke="var(--accent-secondary)" strokeWidth="2.1" strokeDasharray="4 3" fill={tint("--accent-secondary", 10)} />
      <text x="24" y="20" fill="var(--accent-secondary)" fontSize="11" fontWeight="bold" stroke="none">A</text>
      <circle cx="38" cy="36" r="4" fill="var(--accent-gold)" stroke="none" />
      <circle cx="52" cy="50" r="4" fill="var(--accent-gold)" stroke="none" />
      <circle cx="54" cy="32" r="4" fill="var(--accent-primary)" stroke="none" />
      <path d="M58 48 Q76 60 92 50" stroke="var(--accent-gold)" strokeWidth="1.6" />
      <rect x="88" y="36" width="20" height="16" rx="4" stroke="var(--accent-gold)" strokeWidth="2" fill={tint("--accent-gold", 22)} />
    </>
  );
}

export function MirrorVortexDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <NestedShelf />)
    .with(2, () => <SelfMirror />)
    .with(3, () => <SieveGate />)
    .with(4, () => <TwinMirrors />)
    .otherwise(() => <FencedHarbor />);
}
