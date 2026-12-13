import * as THREE from "three";
import { flatMap, map, max, min, range, values } from "lodash-es";
import { legibleScale, screenBox, siteToWorld } from "./frame";
import { symbolsOf } from "./rules-address";
import { addressPos, CLIMB, familyLayout, TEXT, PANEL_H, PANEL_W, SEED_DX, SEED_DZ, SEED_ROW, SEED_Z, seedSpot } from "./layout";
import type { PanelShape, Plan } from "./look";
import { treeOf } from "./tree";
import type { Base, Spec } from "./types";

/**
 * Everything placed before a single mesh exists, for wide canvases: where
 * each knot of the tarombo (or each address) stands, the seed tray, the
 * climb window and the papan right of them, as site points. The camera is
 * framed on these points, and the text size is chosen from them so letters
 * stay readable.
 */

/** Every address up to `depth` (ℕ* shows three successors per knot). */
export const allAddresses = (base: Base, depth: number): string[] => {
  if (depth <= 0) return [""];
  const below = allAddresses(base, depth - 1);
  return [...below, ...flatMap(below.filter((a) => a.length === depth - 1), (a) => map(symbolsOf(base), (s) => a + s))];
};

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/** A knot with its label: the bud and the name above it. */
const knotBox = (p: THREE.Vector3, half: number, top = 0.85) => [v(p.x - half, p.y - 0.3, p.z), v(p.x + half, p.y + top, p.z)];

export const WIDE_PANEL: PanelShape = { w: PANEL_W, h: PANEL_H, base: 0.3, titleY: 0.42, lineTop: 0.38, row: 0.43, lines: 6, btnBase: 0.36, btnStep: 0.52, inRow: false };

/** Corners of the papan whose left edge stands at `right`, scaled by `ui`. */
const panelCorners = (right: number, ui: number) => {
  const x = right + 0.3 + (PANEL_W * ui) / 2;
  const w = (PANEL_W * ui) / 2;
  return [v(x - w, 0), v(x + w, 0), v(x - w, (PANEL_H + 1.1) * ui), v(x + w, (PANEL_H + 1.1) * ui)];
};

/** Widest row Bonar meets (a wide round adds the "…" slot). */
export const widestClimb = (spec: Spec) =>
  max(flatMap(spec.climb?.rounds ?? [], (r) => map(r.steps, (s) => s.kids.length + (r.kind === "wide" ? 1 : 0)))) ?? 0;

export function widePlan(spec: Spec): Plan {
  const tree = spec.knots ? treeOf(spec.knots) : null;
  const pos = tree ? familyLayout(tree) : {};
  const base = spec.sprout?.base ?? "binary";
  const n = spec.knots?.length ?? 0;
  const family = flatMap(values(pos), (p) => knotBox(p, 0.85, 1.1));
  const sprout = spec.sprout;
  const addr = sprout ? flatMap(allAddresses(sprout.base, sprout.depth), (a) => knotBox(addressPos(sprout.base, a), 0.5, 1.15)) : [];
  const seeds = spec.grow ? flatMap(range(n), (i) => knotBox(seedSpot(i, n), 0.8)) : [];
  const climbWidth = (widestClimb(spec) - 1) * CLIMB.dx + 1.6;
  const climb = spec.climb ? [v(-climbWidth / 2, 0), v(climbWidth / 2, CLIMB.y + CLIMB.dy + 1.3)] : [];
  const ground = [v(-1, 0, 0.9), v(1, 0, 0.9)];
  const points = [...family, ...addr, ...seeds, ...climb, ...ground];
  const right = (max(map(points, "x")) ?? 2) + 0.4;
  const ui = legibleScale(screenBox([], map([...points, ...panelCorners(right, 1)], siteToWorld)));
  const px = right + 0.3 + (PANEL_W * ui) / 2;
  const rows = Math.ceil(n / SEED_ROW);
  return {
    tall: false,
    ui,
    tree,
    pos,
    addrAt: (a) => addressPos(base, a),
    dotAt: (a, side) => (side ? addressPos(base, `${a}3`).add(v(0.55, 0.45)) : addressPos(base, a).add(v(0, 0.9))),
    nameY: () => 0.5,
    shown: (_, text) => text,
    ghostY: () => 0.45,
    step: TEXT.knot * ui + 0.08,
    tagY: () => 0.5 + TEXT.knot * ui + 0.08,
    signAt: v(-1.45, 0.3, 0.2),
    tray: {
      at: (i) => seedSpot(i, n),
      nameY: 0.78,
      side: false,
      block: { x: 0, z: SEED_Z + ((rows - 1) * SEED_DZ) / 2, w: Math.min(n, SEED_ROW) * SEED_DX + (n > SEED_ROW ? SEED_DX : 0) + 0.2, d: rows * SEED_DZ },
    },
    climb: { dx: CLIMB.dx, dy: CLIMB.dy, nameY: 0.5, lift: () => 0, chip: TEXT.knot * ui + 0.12, fog: 1.25, fogWidth: 9.5 },
    panel: WIDE_PANEL,
    panelAt: v(px, 0, 0),
    roster: 6,
    scenery: { x0: (min(map(points, "x")) ?? 0) - 1.2, x1: px + 3.0 * ui, z1: 4.6, front: true },
    points: [...points, ...panelCorners(right, ui)],
    box: null,
  };
}
