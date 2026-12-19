import React from "react";

const BACKDROP_STYLE: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" };

export function StageBackdropSvg() {
  return (
    <svg viewBox="0 0 960 540" style={BACKDROP_STYLE}>
      <defs>
        <pattern id="qGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
        </pattern>
        <radialGradient id="qAuraA" cx="20%" cy="25%" r="55%">
          <stop offset="0%" stopColor="rgba(240,100,73,0.2)" />
          <stop offset="100%" stopColor="rgba(240,100,73,0)" />
        </radialGradient>
        <radialGradient id="qAuraB" cx="80%" cy="75%" r="55%">
          <stop offset="0%" stopColor="rgba(73,182,198,0.2)" />
          <stop offset="100%" stopColor="rgba(73,182,198,0)" />
        </radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#qGrid)" />
      <rect width="960" height="540" fill="url(#qAuraA)" />
      <rect width="960" height="540" fill="url(#qAuraB)" />
    </svg>
  );
}
