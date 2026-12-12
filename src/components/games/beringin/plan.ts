import * as THREE from "three";
import { flatMap, map, max, range, values } from "lodash-es";
import { symbolsOf } from "./rules-address";
import { addressPos, CLIMB, familyLayout, PANEL_H, PANEL_W, seedSpot } from "./layout";
import { treeOf, type Tree } from "./tree";
import type { Base, Spec } from "./types";

/**
 * Everything placed before a single mesh exists: where each knot of the
 * tarombo (or each address) stands, the seed tray, the climb window and the
 * papan, as site points. The camera is framed on these points, and the text
 * size is chosen from them so letters stay readable.
 */

export interface Plan {
  tree: Tree | null;
  pos: Record<string, THREE.Vector3>;
  /** Right end of the play area (x), where the papan begins. */
  right: number;
  /** Site points the camera must see (without the papan). */
  points: THREE.Vector3[];
  climbWidth: number;
}

/** Every address up to `depth` (ℕ* shows three successors per knot). */
export const allAddresses = (base: Base, depth: number): string[] => {
  if (depth <= 0) return [""];
  const below = allAddresses(base, depth - 1);
  return [...below, ...flatMap(below.filter((a) => a.length === depth - 1), (a) => map(symbolsOf(base), (s) => a + s))];
};

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/** A knot with its label: the bud and the name above it. */
const knotBox = (p: THREE.Vector3, half: number, top = 0.85) => [v(p.x - half, p.y - 0.3, p.z), v(p.x + half, p.y + top, p.z)];

export function planOf(spec: Spec): Plan {
  const tree = spec.knots ? treeOf(spec.knots) : null;
  const pos = tree ? familyLayout(tree) : {};
  const family = flatMap(values(pos), (p) => knotBox(p, 0.85, 1.1));
  const sprout = spec.sprout;
  const addr = sprout
    ? flatMap(allAddresses(sprout.base, sprout.depth), (a) => knotBox(addressPos(sprout.base, a), 0.5, 1.15))
    : [];
  const seeds = spec.grow && spec.knots ? flatMap(range(spec.knots.length), (i) => knotBox(seedSpot(i, spec.knots?.length ?? 0), 0.8)) : [];
  const widest = max(flatMap(spec.climb?.rounds ?? [], (r) => map(r.steps, (s) => s.kids.length + (r.kind === "wide" ? 1 : 0)))) ?? 0;
  const climbWidth = (widest - 1) * CLIMB.dx + 1.6;
  const climb = spec.climb ? [v(-climbWidth / 2, 0), v(climbWidth / 2, CLIMB.y + CLIMB.dy + 1.3)] : [];
  const ground = [v(-1, 0, 0.9), v(1, 0, 0.9)];
  const points = [...family, ...addr, ...seeds, ...climb, ...ground];
  const right = (max(map(points, "x")) ?? 2) + 0.4;
  return { tree, pos, right, points, climbWidth };
}

/** Corners of the papan when its text (and so the board) is scaled by `ui`. */
export const panelPoints = (plan: Plan, ui: number) => {
  const x = panelX(plan, ui);
  const w = (PANEL_W * ui) / 2;
  return [v(x - w, 0), v(x + w, 0), v(x - w, (PANEL_H + 1.1) * ui), v(x + w, (PANEL_H + 1.1) * ui)];
};

export const panelX = (plan: Plan, ui: number) => plan.right + 0.3 + (PANEL_W * ui) / 2;
