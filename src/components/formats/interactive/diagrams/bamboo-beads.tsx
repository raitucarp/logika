import React from "react";
import type { DiagramStepProps } from "./diagram-step";

export function BambooBeadsDiagram({ stepNumber }: DiagramStepProps) {
  if (stepNumber === 1) {
    const beads = [24, 46, 68, 90].map((cx, i) => {
      const beadFill = i === 0 ? "var(--accent-gold)" : "var(--accent-secondary)";
      return (
        <g key={cx}>
          <ellipse cx={cx} cy="46" rx="8" ry="6" fill={beadFill} stroke="none" />
          <text x={cx} y="68" textAnchor="middle" fill="var(--ink-secondary)" fontSize="9.5" fontWeight="bold" stroke="none">
            {i}
          </text>
        </g>
      );
    });
    return (
      <>
        <line x1="14" y1="54" x2="106" y2="54" stroke="var(--border-strong)" strokeWidth="1.4" />
        {beads}
        <path d="M98 46 H108 M104 42 L109 46 L104 50" stroke="var(--accent-primary)" strokeWidth="1.6" />
      </>
    );
  }
  if (stepNumber === 2) {
    return (
      <>
        <path d="M14 58 H106 M26 42 H94 M38 26 H82" stroke="var(--accent-secondary)" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="34" cy="42" r="4" fill="var(--accent-primary)" stroke="none" />
        <circle cx="60" cy="26" r="4" fill="var(--accent-gold)" stroke="none" />
        <circle cx="86" cy="42" r="4" fill="var(--accent-primary)" stroke="none" />
        <text x="60" y="72" textAnchor="middle" fill="var(--ink-secondary)" fontSize="9.5" fontWeight="bold" stroke="none">
          ℤ ⊊ ℚ
        </text>
      </>
    );
  }
  if (stepNumber === 3) {
    return (
      <>
        <rect x="14" y="14" width="92" height="56" rx="14" stroke="var(--accent-secondary)" strokeWidth="1.8" />
        <rect x="24" y="22" width="72" height="40" rx="10" stroke="var(--accent-gold)" strokeWidth="1.6" />
        <rect x="36" y="30" width="48" height="24" rx="7" stroke="var(--accent-primary)" strokeWidth="1.6" />
        <line x1="20" y1="42" x2="100" y2="42" stroke="var(--ink-primary)" strokeWidth="2" />
      </>
    );
  }
  return (
    <>
      <path d="M16 46 Q38 18 60 40 T104 34" stroke="var(--accent-gold)" strokeWidth="2.2" />
      <circle cx="30" cy="34" r="5.5" fill="var(--accent-primary)" stroke="none" />
      <circle cx="48" cy="31" r="5.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.5" />
      <circle cx="68" cy="42" r="5.5" fill="var(--accent-primary)" stroke="none" />
      <circle cx="88" cy="38" r="5.5" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="1.5" />
      <ellipse cx="94" cy="62" rx="12" ry="6" stroke="var(--ink-muted)" strokeWidth="1.4" strokeDasharray="3 2" />
      <text x="74" y="65" fill="var(--ink-muted)" fontSize="9.5" fontWeight="bold" stroke="none">
        Λ
      </text>
    </>
  );
}
