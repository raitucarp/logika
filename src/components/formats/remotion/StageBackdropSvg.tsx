import React from "react";
import * as Drawing from "@/components/ui/Drawing";

const BACKDROP_STYLE: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  pointerEvents: "none",
};
const BACKDROP_VIEW = "0 0 960 540";

const GRID = {
  pattern: { id: "qGrid", width: "40", height: "40", patternUnits: "userSpaceOnUse" },
  lines: { d: "M 40 0 L 0 0 0 40", fill: "none", stroke: "rgba(148,163,184,0.08)", strokeWidth: "1" },
} as const;
const CORAL_AURA = {
  gradient: { id: "qAuraA", cx: "20%", cy: "25%", r: "55%" },
  core: { offset: "0%", stopColor: "rgba(240,100,73,0.2)" },
  edge: { offset: "100%", stopColor: "rgba(240,100,73,0)" },
} as const;
const TEAL_AURA = {
  gradient: { id: "qAuraB", cx: "80%", cy: "75%", r: "55%" },
  core: { offset: "0%", stopColor: "rgba(73,182,198,0.2)" },
  edge: { offset: "100%", stopColor: "rgba(73,182,198,0)" },
} as const;

const SHEET = { width: "960", height: "540" } as const;
const SHEETS = {
  grid: { ...SHEET, fill: "url(#qGrid)" },
  coralAura: { ...SHEET, fill: "url(#qAuraA)" },
  tealAura: { ...SHEET, fill: "url(#qAuraB)" },
} as const;

/** One soft glow, fading from its centre to nothing. */
function AuraGradient({ gradient, core, edge }: typeof CORAL_AURA | typeof TEAL_AURA) {
  return (
    <radialGradient {...gradient}>
      <stop {...core} />
      <stop {...edge} />
    </radialGradient>
  );
}

/** Behind every act: a faint grid under a coral and a teal glow. */
export function StageBackdropSvg() {
  return (
    <Drawing.Canvas viewBox={BACKDROP_VIEW} style={BACKDROP_STYLE}>
      <Drawing.Definitions>
        <Drawing.Pattern {...GRID.pattern}>
          <Drawing.Path {...GRID.lines} />
        </Drawing.Pattern>
        <AuraGradient {...CORAL_AURA} />
        <AuraGradient {...TEAL_AURA} />
      </Drawing.Definitions>
      <Drawing.Rectangle {...SHEETS.grid} />
      <Drawing.Rectangle {...SHEETS.coralAura} />
      <Drawing.Rectangle {...SHEETS.tealAura} />
    </Drawing.Canvas>
  );
}
