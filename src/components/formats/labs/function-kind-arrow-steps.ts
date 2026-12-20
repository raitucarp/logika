import { functionKind } from "./FunctionKindsLabs.styles";

export const LEFT = 118;

export const RIGHT = 282;

export const TOP = 58;

export const GAP = 44;

export const NODE_RADIUS = 15;

export const rowY = (index: number) => TOP + index * GAP;

export const FUNCTION_KIND_ARROW_STEPS = {
  dancerHalo: { cx: LEFT, r: NODE_RADIUS + 5, opacity: 0.35 },
  dancerDisc: { cx: LEFT, r: NODE_RADIUS, fill: "var(--bg-surface)", strokeWidth: 2.4 },
  dancerLabel: {
    x: LEFT,
    textAnchor: "middle",
    fontSize: "16",
    fontWeight: "700",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
  dancerName: {
    x: LEFT - NODE_RADIUS - 10,
    textAnchor: "end",
    fontSize: "15",
    fontWeight: "600",
    fill: "var(--ink-muted)",
  },
  materialBox: { x: RIGHT - NODE_RADIUS, width: NODE_RADIUS * 2, height: NODE_RADIUS * 2 - 4, rx: 5, strokeWidth: 2.4 },
  materialLabel: { x: RIGHT, textAnchor: "middle", fontSize: "16", fontWeight: "700", fill: "var(--ink-primary)" },
  materialName: { x: RIGHT + NODE_RADIUS + 10, fontSize: "15", fontWeight: "600" },
  spareMaterial: { opacity: 0.4 },
  spareBox: {
    x: RIGHT - NODE_RADIUS,
    width: NODE_RADIUS * 2,
    height: 16,
    rx: 8,
    stroke: "var(--ink-muted)",
    strokeWidth: 1.6,
    strokeDasharray: "3 3",
  },
  spareName: { x: RIGHT + NODE_RADIUS + 10, fontSize: "15", fill: "var(--ink-muted)" },
  drawing: { className: functionKind.diagramSvg(), fill: "none" },
  domainName: {
    x: LEFT,
    y: 22,
    textAnchor: "middle",
    fontSize: "15",
    fontWeight: "700",
    fill: "var(--accent-secondary)",
  },
  codomainName: {
    x: RIGHT,
    y: 22,
    textAnchor: "middle",
    fontSize: "15",
    fontWeight: "700",
    fill: "var(--accent-gold)",
  },
  domainOval: { cx: LEFT, rx: 40, stroke: "var(--accent-secondary)", strokeWidth: 2, opacity: 0.5 },
  codomainOval: { cx: RIGHT, rx: 40, stroke: "var(--accent-gold)", strokeWidth: 2, opacity: 0.6 },
} as const;
