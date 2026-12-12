import React from "react";

export function AssemblyDiagramSvg({ stepNumber }: { stepNumber: number }) {
  return (
    <div
      className="w-full sm:w-36 h-28 shrink-0 rounded-2xl flex items-center justify-center p-2.5"
      style={{ backgroundColor: "var(--bg-canvas)", border: "1.5px solid var(--border-strong)" }}
    >
      <svg viewBox="0 0 120 84" className="w-full h-full" fill="none" stroke="var(--ink-primary)" strokeWidth="1.8">
        {stepNumber === 1 && (
          <>
            <ellipse cx="60" cy="48" rx="34" ry="18" stroke="var(--accent-gold)" strokeWidth="2.2" />
            <circle cx="48" cy="44" r="6" fill="var(--accent-primary)" stroke="none" />
            <circle cx="66" cy="50" r="6" fill="var(--accent-secondary)" stroke="none" />
            <circle cx="62" cy="34" r="5" fill="var(--accent-gold)" stroke="none" />
          </>
        )}
        {stepNumber === 2 && (
          <>
            <circle cx="44" cy="42" r="22" stroke="var(--accent-primary)" />
            <circle cx="76" cy="42" r="22" stroke="var(--accent-secondary)" strokeDasharray="4 3" />
            <circle cx="60" cy="42" r="7" fill="var(--accent-gold)" stroke="none" />
          </>
        )}
        {stepNumber === 3 && (
          <>
            <circle cx="60" cy="42" r="28" stroke="var(--accent-secondary)" />
            <circle cx="60" cy="42" r="18" stroke="var(--accent-gold)" />
            <circle cx="60" cy="42" r="8" fill="var(--accent-primary)" stroke="none" />
          </>
        )}
        {stepNumber >= 4 && (
          <>
            <path d="M 22 52 Q 42 20 60 42 T 98 34" stroke="var(--accent-primary)" strokeWidth="2.4" />
            <circle cx="34" cy="39" r="5.5" fill="var(--accent-gold)" stroke="none" />
            <circle cx="60" cy="42" r="5.5" fill="var(--accent-secondary)" stroke="none" />
            <circle cx="84" cy="39" r="5.5" fill="var(--accent-primary)" stroke="none" />
          </>
        )}
      </svg>
    </div>
  );
}
