import { flatMap, round } from "lodash-es";

export { PATHWAY_GROUPS } from "@/data/catalog";

export type NodeTier = "gateway" | "keystone" | "notable" | "small" | "locked";

export interface TreeNode {
  id: string;
  x: number;
  y: number;
  tier: NodeTier;
  title: string;
  subtitle: string;
  description: string;
  xp?: number;
  href?: string;
  completed: boolean;
  unlocked: boolean;
  accentVar: string;
}

export interface TreeEdge {
  id: string;
  from: string;
  to: string;
  curveOffset: number;
  lit: boolean;
  locked: boolean;
  accentVar: string;
}

export interface TreeHalo {
  x: number;
  y: number;
  r: number;
  accentVar: string;
}

/** A self-contained slice of the tree; slices are concatenated in paint order. */
export interface TreeGraph {
  nodes: TreeNode[];
  edges: TreeEdge[];
  halos: TreeHalo[];
}

export const mergeGraphs = (parts: Partial<TreeGraph>[]): TreeGraph => ({
  nodes: flatMap(parts, (p) => p.nodes ?? []),
  edges: flatMap(parts, (p) => p.edges ?? []),
  halos: flatMap(parts, (p) => p.halos ?? []),
});

export const SECTOR_ACCENT_VARS = [
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--accent-gold)",
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--accent-gold)",
];

/**
 * Point on a circle. Rounded to 3 decimals so server (Node) and browser
 * trigonometry agree exactly and SVG attributes hydrate without mismatch.
 */
export function polar(r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: round(Math.cos(rad) * r, 3), y: round(Math.sin(rad) * r, 3) };
}

export function quadPath(x1: number, y1: number, x2: number, y2: number, curveOffset: number) {
  if (Math.abs(curveOffset) < 0.5) {
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * curveOffset;
  const cy = my + (dx / len) * curveOffset;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}
