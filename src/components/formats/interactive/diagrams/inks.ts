/** The theme colours diagrams are drawn in; they follow the palette and the light or dark mode. */
export const INK = {
  primary: "var(--accent-primary)",
  secondary: "var(--accent-secondary)",
  gold: "var(--accent-gold)",
  strong: "var(--ink-primary)",
  soft: "var(--ink-secondary)",
  muted: "var(--ink-muted)",
  border: "var(--border-strong)",
  paper: "var(--bg-canvas)",
  surface: "var(--bg-surface)",
  raised: "var(--bg-elevated)",
} as const;

/** A light wash of a theme colour, so the paper shows through. */
export const washOf = (ink: string, percent: number) => `color-mix(in srgb, ${ink} ${percent}%, transparent)`;

/** Shapes inherit an outline from the drawing; a solid one switches it off. */
export const NO_OUTLINE = "none";
