import React from "react";
import type { DiagramStepProps } from "./diagram-step";

export function TwinPondsDiagram({ stepNumber }: DiagramStepProps) {
  if (stepNumber === 1) {
    return (
      <>
        <circle cx="34" cy="42" r="20" stroke="var(--accent-primary)" strokeWidth="2.1" fill="color-mix(in srgb, var(--accent-primary) 12%, transparent)" />
        <circle cx="86" cy="42" r="20" stroke="var(--accent-secondary)" strokeWidth="2.1" fill="color-mix(in srgb, var(--accent-secondary) 12%, transparent)" />
        <line x1="60" y1="22" x2="60" y2="62" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
      </>
    );
  }
  if (stepNumber === 2) {
    return (
      <>
        <path
          d="M36 22 A20 20 0 1 0 36 62 H84 A20 20 0 1 0 84 22 Z"
          stroke="var(--accent-secondary)"
          strokeWidth="2.2"
          fill="color-mix(in srgb, var(--accent-secondary) 18%, transparent)"
        />
        <circle cx="36" cy="42" r="4.5" fill="var(--accent-primary)" stroke="none" />
        <circle cx="60" cy="42" r="4.5" fill="var(--accent-gold)" stroke="none" />
        <circle cx="84" cy="42" r="4.5" fill="var(--accent-secondary)" stroke="none" />
      </>
    );
  }
  if (stepNumber === 3) {
    return (
      <>
        <circle cx="46" cy="42" r="22" stroke="var(--accent-primary)" strokeWidth="1.9" />
        <circle cx="74" cy="42" r="22" stroke="var(--accent-secondary)" strokeWidth="1.9" />
        <path d="M60 24 A22 22 0 0 1 60 60 A22 22 0 0 1 60 24 Z" fill="var(--accent-gold)" opacity="0.72" stroke="none" />
        <circle cx="60" cy="42" r="4.5" fill="#fff" stroke="none" />
      </>
    );
  }
  if (stepNumber === 4) {
    return (
      <>
        <circle cx="28" cy="36" r="14" stroke="var(--accent-primary)" strokeWidth="1.9" />
        <circle cx="60" cy="28" r="14" stroke="var(--accent-secondary)" strokeWidth="1.9" />
        <circle cx="92" cy="36" r="14" stroke="var(--accent-gold)" strokeWidth="1.9" />
        <path d="M36 48 L56 62 M60 42 V60 M84 48 L64 62" stroke="var(--ink-secondary)" strokeWidth="1.4" />
        <circle cx="60" cy="64" r="6" fill="var(--accent-secondary)" stroke="none" />
      </>
    );
  }
  return (
    <>
      <circle cx="46" cy="42" r="22" stroke="var(--accent-primary)" strokeWidth="2.1" fill="color-mix(in srgb, var(--accent-primary) 20%, transparent)" />
      <circle cx="74" cy="42" r="22" stroke="var(--accent-secondary)" strokeWidth="1.8" strokeDasharray="3 2" fill="var(--bg-canvas)" />
      <line x1="60" y1="16" x2="60" y2="68" stroke="var(--accent-gold)" strokeWidth="2.6" strokeLinecap="round" />
    </>
  );
}
