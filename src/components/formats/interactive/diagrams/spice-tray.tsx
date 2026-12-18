import React from "react";
import type { DiagramStepProps } from "./diagram-step";

export function SpiceTrayDiagram({ stepNumber }: DiagramStepProps) {
  if (stepNumber === 1) {
    return (
      <>
        <polygon
          points="36,16 84,16 102,34 102,54 84,70 36,70 18,54 18,34"
          stroke="var(--accent-gold)"
          strokeWidth="2.1"
          fill="color-mix(in srgb, var(--accent-gold) 8%, transparent)"
        />
        <rect x="34" y="34" width="20" height="6" rx="3" transform="rotate(-22 44 37)" fill="var(--accent-primary)" stroke="none" />
        <circle cx="72" cy="36" r="6" fill="var(--accent-secondary)" stroke="none" />
        <path d="M58 50 L62 56 L68 54 L64 60 L66 66 L60 62 L54 66 L56 60 L52 54 L58 56 Z" fill="var(--accent-gold)" stroke="none" />
      </>
    );
  }
  if (stepNumber === 2) {
    return (
      <>
        <ellipse cx="60" cy="46" rx="42" ry="24" stroke="var(--accent-gold)" strokeWidth="1.8" />
        <circle cx="40" cy="48" r="6" fill="var(--accent-secondary)" stroke="none" />
        <rect x="66" y="42" width="18" height="6" rx="3" transform="rotate(18 75 45)" fill="var(--accent-primary)" stroke="none" />
        <path d="M44 35 Q60 22 76 35" stroke="var(--ink-secondary)" strokeWidth="1.5" strokeDasharray="3 2" />
        <path d="M73 31 L77 35 L72 37" stroke="var(--ink-secondary)" strokeWidth="1.5" />
        <circle cx="60" cy="56" r="4" stroke="var(--accent-primary)" strokeDasharray="2 2" />
        <line x1="55" y1="61" x2="65" y2="51" stroke="var(--accent-primary)" strokeWidth="1.4" />
      </>
    );
  }
  if (stepNumber === 3) {
    return (
      <>
        <circle cx="54" cy="42" r="24" stroke="var(--accent-gold)" strokeWidth="2.2" />
        <path d="M36 34 H72 M32 42 H76 M36 50 H72 M46 22 V62 M54 19 V65 M62 22 V62" stroke="var(--border-strong)" strokeWidth="1" />
        <circle cx="46" cy="38" r="4.5" fill="var(--accent-primary)" stroke="none" />
        <circle cx="60" cy="46" r="4.5" fill="var(--accent-secondary)" stroke="none" />
        <circle cx="96" cy="42" r="4" stroke="var(--ink-muted)" strokeDasharray="2 2" />
      </>
    );
  }
  if (stepNumber === 4) {
    return (
      <>
        <line x1="60" y1="16" x2="60" y2="68" stroke="var(--accent-gold)" strokeWidth="2.2" />
        <rect x="44" y="68" width="32" height="5" rx="2.5" fill="var(--ink-primary)" stroke="none" />
        <line x1="26" y1="26" x2="94" y2="26" stroke="var(--accent-gold)" strokeWidth="2.2" />
        <path d="M26 26 L18 48 M26 26 L34 48 M15 48 Q26 58 37 48 Z" stroke="var(--accent-primary)" strokeWidth="1.6" />
        <path d="M94 26 L86 48 M94 26 L102 48 M83 48 Q94 58 105 48 Z" stroke="var(--accent-secondary)" strokeWidth="1.6" />
        <path d="M46 15 H74 M50 12 L45 15 L50 18 M70 12 L75 15 L70 18" stroke="var(--accent-secondary)" strokeWidth="1.4" />
      </>
    );
  }
  return (
    <>
      <path d="M18 38 Q20 62 38 62 Q56 62 58 38 Z" stroke="var(--accent-primary)" strokeWidth="2" />
      <ellipse cx="38" cy="38" rx="20" ry="5" stroke="var(--accent-primary)" strokeWidth="1.6" />
      <rect x="68" y="38" width="34" height="22" rx="4" stroke="var(--accent-secondary)" strokeWidth="2" strokeDasharray="3 2" />
      <line x1="68" y1="46" x2="102" y2="46" stroke="var(--accent-secondary)" strokeWidth="1" />
      <text x="60" y="25" textAnchor="middle" fill="var(--accent-gold)" fontSize="13" fontWeight="bold" stroke="none">
        ∅ = ∅
      </text>
    </>
  );
}
