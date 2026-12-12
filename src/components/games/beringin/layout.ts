import * as THREE from "three";
import { floor, map, max, min, reduce, sum } from "lodash-es";
import { match } from "ts-pattern";
import { kidsOf, rootOf, type Tree } from "./tree";
import type { Base } from "./types";

/**
 * Where things stand, in the site's own frame: the site group is turned 45°
 * so local x runs straight across the screen, y up the screen, and +z toward
 * the viewer. The banyan grows in the plane z = 0 from its trunk at the soil;
 * the seed tray lies in front, the papan tarombo stands to the right.
 */

export const SITE_TURN = Math.PI / 4;
export const DX = 1.75;
export const DY = 1.2;
export const ROOT_Y = 0.8;
export const SEED_Z = 1.75;
export const SEED_DX = 1.75;
export const SEED_ROW = 5;
export const PANEL_W = 5;
export const PANEL_H = 4.3;
/** Climb window: Bonar's knot, the row of children above it, the fog above them. */
export const CLIMB = { y: 0.9, dy: 1.85, dx: 1.8 };

/**
 * World sizes of in-world text. On a 1221 × 686 canvas a glyph is 2/3 of a
 * sprite's height and the view shows 343/half px per world unit, so a size
 * s reads as 228.7·s/half px; `legibleScale` (frame.ts) raises every size
 * when the view would make the smallest one fall under 14 px.
 */
export const TEXT = { knot: 0.28, line: 0.27, title: 0.31, button: 0.29, chip: 0.28, tag: 0.27 };
export const TEXT_MIN = 0.27;

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
export const yAt = (depth: number) => ROOT_Y + depth * DY;

/** Tidy layout: leaves side by side in reading order, every parent centred over its children. */
export function familyLayout(t: Tree): Record<string, THREE.Vector3> {
  const place = (id: string, depth: number, next: number): { pos: Record<string, THREE.Vector3>; next: number } => {
    const kids = kidsOf(t, id);
    if (kids.length === 0) return { pos: { [id]: v(next * DX, yAt(depth)) }, next: next + 1 };
    const acc = reduce(
      kids,
      (a, k) => {
        const r = place(k, depth + 1, a.next);
        return { pos: { ...a.pos, ...r.pos }, next: r.next };
      },
      { pos: {} as Record<string, THREE.Vector3>, next }
    );
    const xs = map(kids, (k) => acc.pos[k].x);
    return { pos: { ...acc.pos, [id]: v(((min(xs) ?? 0) + (max(xs) ?? 0)) / 2, yAt(depth)) }, next: acc.next };
  };
  const { pos, next } = place(rootOf(t), 0, 0);
  const shift = ((next - 1) * DX) / 2;
  return reduce(Object.keys(pos), (acc, id) => ({ ...acc, [id]: pos[id].clone().setX(pos[id].x - shift) }), {} as Record<string, THREE.Vector3>);
}

/** Address trees: each symbol moves a knot by a shrinking offset (halves for {0,1}*, thirds for ℕ*). */
export function addressPos(base: Base, addr: string) {
  const { span, arity, mid } = match(base)
    .with("binary", () => ({ span: 8.4, arity: 2, mid: 0.5 }))
    .with("nat", () => ({ span: 10.2, arity: 3, mid: 2 }))
    .exhaustive();
  const x = sum(map(addr.split(""), (ch, i) => (Number(ch) - mid) * (span / arity ** (i + 1))));
  return v(x, yAt(addr.length));
}

export const SEED_DZ = 1.6;

/** Seed tray spot of the i-th seed: rows of five in front of the banyan, the second row staggered so names never cover seeds. */
export function seedSpot(i: number, n: number) {
  const row = floor(i / SEED_ROW);
  const inRow = Math.min(SEED_ROW, n - row * SEED_ROW);
  const centred = ((i % SEED_ROW) - (inRow - 1) / 2) * SEED_DX;
  // A back row sits in the gaps of the front row, so its names never cover a seed.
  const shift = row > 0 && (inRow - Math.min(n, SEED_ROW)) % 2 === 0 ? SEED_DX / 2 : 0;
  return v(centred + shift, 0.08, SEED_Z + row * SEED_DZ);
}
