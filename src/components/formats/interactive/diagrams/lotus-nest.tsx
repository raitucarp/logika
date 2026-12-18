import React from "react";
import type { DiagramStepProps } from "./diagram-step";

export function LotusNestDiagram({ stepNumber }: DiagramStepProps) {
  if (stepNumber === 1) {
    return (
      <>
        <circle cx="60" cy="42" r="30" stroke="var(--accent-secondary)" strokeWidth="2.1" fill="color-mix(in srgb, var(--accent-secondary) 10%, transparent)" />
        <circle cx="60" cy="42" r="17" stroke="var(--accent-gold)" strokeWidth="2" fill="color-mix(in srgb, var(--accent-gold) 14%, transparent)" />
        <path d="M60 12 V24 M60 60 V72 M30 42 H42 M78 42 H90" stroke="var(--accent-secondary)" strokeWidth="1.2" opacity="0.6" />
      </>
    );
  }
  if (stepNumber === 2) {
    return (
      <>
        <circle cx="55" cy="42" r="24" stroke="var(--accent-primary)" strokeWidth="2" />
        <circle cx="65" cy="42" r="24" stroke="var(--accent-secondary)" strokeWidth="2" strokeDasharray="4 2" />
        <path d="M48 42 H72 M52 38 L47 42 L52 46 M68 38 L73 42 L68 46" stroke="var(--accent-gold)" strokeWidth="1.8" />
      </>
    );
  }
  if (stepNumber === 3) {
    return (
      <>
        <circle cx="34" cy="44" r="8" fill="var(--accent-gold)" stroke="var(--ink-primary)" strokeWidth="1.4" />
        <text x="34" y="68" textAnchor="middle" fill="var(--ink-secondary)" fontSize="10" fontWeight="bold" stroke="none">
          x ∈ A
        </text>
        <path d="M66 36 Q66 56 84 56 Q102 56 102 36 Q84 44 66 36 Z" stroke="var(--accent-secondary)" strokeWidth="2" fill="color-mix(in srgb, var(--accent-secondary) 14%, transparent)" />
        <circle cx="84" cy="41" r="7" fill="var(--accent-gold)" stroke="none" />
        <text x="84" y="68" textAnchor="middle" fill="var(--accent-secondary)" fontSize="10" fontWeight="bold" stroke="none">
          {"{x} ⊆ A"}
        </text>
      </>
    );
  }
  const petals = [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    const x = 60 + Math.cos(rad) * 23;
    const y = 44 + Math.sin(rad) * 18;
    return (
      <ellipse
        key={deg}
        cx={x}
        cy={y}
        rx="8"
        ry="4.5"
        transform={`rotate(${deg} ${x} ${y})`}
        stroke="var(--accent-primary)"
        strokeWidth="1.6"
        fill="color-mix(in srgb, var(--accent-primary) 16%, transparent)"
      />
    );
  });
  return (
    <>
      <circle cx="60" cy="44" r="9" fill="var(--accent-gold)" stroke="none" />
      {petals}
    </>
  );
}
