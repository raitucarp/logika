import { inverse } from "./InversesLabs.styles";

export const LEFT = 130;

export const RIGHT = 290;

export const TOP = 58;

export const GAP = 48;

export const NODE = { width: 50, height: 28 };

export const rowY = (index: number) => TOP + index * GAP;

export type Tone = "forth" | "back" | "warn";

export const TONE_COLOR: Record<Tone, string> = {
  forth: "var(--ink-secondary)",
  back: "var(--accent-gold)",
  warn: "var(--accent-primary)",
};

export const INVERSE_ARROW_STEPS = {
  forth: { stroke: TONE_COLOR.forth, strokeWidth: 2 },
  back: { strokeWidth: 2.6, strokeDasharray: "7 4" },
  signPlate: {
    x: LEFT - NODE.width / 2,
    width: NODE.width,
    height: NODE.height,
    rx: NODE.height / 2,
    fill: "color-mix(in srgb, #d9b56a 35%, var(--bg-surface))",
  },
  signLabel: {
    x: LEFT,
    textAnchor: "middle",
    fontSize: "15",
    fontWeight: "700",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
  signName: {
    x: LEFT - NODE.width / 2 - 8,
    textAnchor: "end",
    fontSize: "13",
    fontWeight: "600",
    fill: "var(--ink-muted)",
  },
  spellingHalo: {
    x: RIGHT - NODE.width / 2 - 5,
    width: NODE.width + 10,
    height: NODE.height + 10,
    rx: 8,
    opacity: 0.35,
  },
  spellingPlate: {
    x: RIGHT - NODE.width / 2,
    width: NODE.width,
    height: NODE.height,
    rx: 4,
    fill: "var(--bg-surface)",
  },
  spellingLabel: { x: RIGHT, textAnchor: "middle", fontSize: "15", fontWeight: "700", fill: "var(--ink-primary)" },
  spellingName: { x: RIGHT + NODE.width / 2 + 8, fontSize: "13", fontWeight: "600", fill: "var(--ink-muted)" },
  drawing: { className: inverse.diagramSvg(), fill: "none" },
  domainName: {
    x: LEFT,
    y: 24,
    textAnchor: "middle",
    fontSize: "15",
    fontWeight: "700",
    fill: "var(--accent-secondary)",
  },
  codomainName: {
    x: RIGHT,
    y: 24,
    textAnchor: "middle",
    fontSize: "15",
    fontWeight: "700",
    fill: "var(--accent-gold)",
  },
} as const;
