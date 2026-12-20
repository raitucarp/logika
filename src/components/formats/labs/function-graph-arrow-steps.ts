import { LAB_LOOKS } from "./lab-looks";

export const LEFT = 78;

export const RIGHT = 222;

export const COLOR = {
  ink: "var(--ink-secondary)",
  wax: "var(--accent-secondary)",
  gold: "var(--accent-gold)",
  muted: "var(--ink-muted)",
};

export const FUNCTION_GRAPH_ARROW_STEPS = {
  arrow: { fill: "none" },
  disc: { r: 13 },
  nodeLabel: { textAnchor: "middle", fontSize: "13", fontWeight: "bold" },
  drawing: { className: LAB_LOOKS.drawing, fill: "none" },
  domainOval: { cx: LEFT, rx: 34, stroke: COLOR.ink, strokeWidth: "1.4" },
  codomainOval: { cx: RIGHT, rx: 34, stroke: COLOR.ink, strokeWidth: "1.4" },
  domainLabel: {
    x: LEFT,
    y: 22,
    textAnchor: "middle",
    fontSize: "15",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
  codomainLabel: {
    x: RIGHT,
    y: 22,
    textAnchor: "middle",
    fontSize: "15",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
} as const;
