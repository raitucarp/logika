import * as THREE from "three";
import { every, flatMap, map, max, range, some } from "lodash-es";
import { addrLabel } from "./rules-address";
import { labelW, smallestScale, tiersOf } from "./tiers";
import { fill } from "./text";
import type { ClimbLook, PanelShape, TrayLook } from "./look";
import type { Labels, Spec } from "./types";

/**
 * Pieces of a tall (portrait) plan in the site frame, whose screen offset is
 * sx = x, sy = SX·y − SZ·z: the climb row with alternating name stacks, the
 * seed tray in short rows, and the wide, short papan. Rects are screen boxes.
 */

export const SX = Math.sqrt(2 / 3);
export const SZ = Math.sqrt(1 / 3);
export const GAP = 0.08;
export const BUD = 0.21;

export interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
  /** Text items (names, chips, signs) must never overlap one another. */
  readonly hasText: boolean;
  readonly what: string;
}

/** A sprite of height `h` centred at a screen point. */
export const rectAt = (sx: number, sy: number, width: number, height: number, what: string, hasText = true): Rect => ({
  x0: sx - width / 2,
  x1: sx + width / 2,
  y0: sy - height / 2,
  y1: sy + height / 2,
  hasText,
  what,
});

/** Tier step (world y) of stacked labels of height lh, and the name height above a bud. */
export const stepOf = (lh: number) => (lh + 0.06) / SX;
export const name0Of = (lh: number, under = BUD) => (under + 0.03 + lh / 2) / SX;

/** Bonar's row: columns wide enough for the longest route and chip, alternating heights when allowed. */
export function tallClimb(spec: Spec, labels: Labels, lh: number, isStagger: boolean): { look: ClimbLook; rects: Rect[] } {
  const rounds = spec.climb?.rounds ?? [];
  const routes = map(rounds, (climbRound) => addrLabel(climbRound.base, map(range(climbRound.steps.length), () => (climbRound.base === "nat" ? "3" : "1")).join("")));
  const counts = flatMap(rounds, ({ steps }) => flatMap(steps, ({ kids }) => map(kids, (kid) => (typeof kid[1] === "number" ? kid[1] : 0))));
  const chips = [labels.chipCut, labels.chipFog, labels.chipInf, fill(labels.chipCount, { n: max(counts) ?? 9 }), fill(labels.chipDead, { n: max(counts) ?? 9 })];
  const width = max(map([...routes, ...chips], (character) => labelW(character, lh))) ?? 1;
  const n = max(flatMap(rounds, ({ steps, kind }) => map(steps, ({ kids }) => kids.length + (kind === "wide" ? 1 : 0)))) ?? 1;
  const step = stepOf(lh);
  const limit = isStagger ? 4 : 2;
  const row = (dx: number, m: number) => tiersOf(map(range(m), (index) => ({ x: (index - (m - 1) / 2) * dx, w: width, h: 2 })), GAP);
  const fits = (dx: number) => every(range(1, n + 1), (m) => every(row(dx, m), (t) => t + 2 <= limit));
  const dx = smallestScale(2 * BUD + GAP, width + 2 * GAP, fits);
  const nameY = name0Of(lh);
  const dy = Math.max(1.45, (SX * nameY + lh / 2 + 0.3) / SX);
  const lift = (index: number, m: number) => (row(dx, m)[index] ?? 0) * step;
  const y = 0.9;
  const kids = flatMap(range(n), (index) => {
    const x = (index - (n - 1) / 2) * dx;
    const top = y + dy + nameY + lift(index, n);
    return [rectAt(x, SX * top, width, lh, "kid"), rectAt(x, SX * (top + step + 0.04), width, lh, "chip"), rectAt(x, SX * (y + dy), 2 * BUD, 2 * BUD, "perch", false)];
  });
  const rects = [...kids, rectAt(0, SX * (y + nameY), width, lh, "bonar"), rectAt(0, SX * y, 2 * BUD, 2 * BUD, "perch", false), rectAt(0, 0, 0.5, 0.1, "trunk", false)];
  const fog = nameY + 2 * step + step + 0.04 + lh / 2 + 0.3;
  return { look: { dx, dy, nameY, lift, chip: step + 0.04, fog, fogWidth: (n - 1) * dx + width + 1 }, rects };
}

/** Seed tray: `per` columns of seeds, each name beside its pod, below `top` (screen), centred on `cx`. */
export function tallTray(names: string[], lh: number, per: number, cx: number, top: number): { look: TrayLook; rects: Rect[]; bottom: number } {
  const width = max(map(names, (name) => labelW(name, lh))) ?? 1;
  const cell = 0.44 + width + 0.14;
  const tall = Math.max(lh, 0.45);
  const dz = (tall + 0.07) / SZ;
  const z0 = (0.245 + tall / 2 - top + 0.12) / SZ;
  const rows = Math.ceil(names.length / per);
  const at = (index: number) => {
    const r = Math.floor(index / per);
    const inRow = Math.min(per, names.length - r * per);
    return new THREE.Vector3(cx + ((index % per) - (inRow - 1) / 2) * cell - (0.04 + width) / 2, 0.08, z0 + r * dz);
  };
  const rects = flatMap(names, (name, index) => {
    const point = at(index);
    const g = SX * point.y - SZ * point.z;
    return [rectAt(point.x + 0.24 + labelW(name, lh) / 2, g + 0.17, labelW(name, lh), lh, "seed"), rectAt(point.x, g + 0.17, 0.36, 0.45, "pod", false)];
  });
  const back = z0 + (rows - 1) * dz;
  const block = { x: cx, z: (z0 + back) / 2, w: Math.min(per, names.length) * cell + 0.1, d: back - z0 + dz };
  const bottom = -SZ * (block.z + block.d / 2);
  return { look: { at, nameY: 0.22, isSide: true, block }, rects: [...rects, rectAt(cx, bottom + 0.05, block.w, 0.1, "tray", false)], bottom };
}

/** Lines and button rows of the papan in every task kind a level has; the board fits the tallest. Short buttons share a row on a `wide` board. */
export function tallPanel(spec: Spec, isWide: boolean): PanelShape {
  const { sprout, prune, climb } = spec;
  const tasks = spec.tasks ?? [];
  const prompts = flatMap(tasks, (task) => (task.kind === "choose" ? [{ lines: task.prompt.length, buttons: task.options.length }] : []));
  const kinds = [
    ...(spec.grow ? [{ lines: 3, buttons: 0 }] : []),
    ...(sprout ? [{ lines: sprout.orders.length + 1, buttons: 0 }] : []),
    ...(prune ? [{ lines: 4, buttons: 0 }] : []),
    ...(some(tasks, ({ kind }) => kind !== "choose") ? [{ lines: 4, buttons: isWide ? 1 : 2 }] : []),
    ...prompts,
    ...(climb ? [{ lines: 4, buttons: 1 }] : []),
  ];
  const row = 0.31;
  const tallest = max(map(kinds, ({ buttons, lines }) => (buttons ? (buttons - 1) * 0.42 + 0.4 : 0) + 0.81 + (lines - 1) * row)) ?? 1.5;
  const isPaired = isWide && some(tasks, ({ kind }) => kind !== "choose");
  return { w: isPaired ? 4.85 : 3.95, h: tallest, base: 0.1, titleY: -0.24, lineTop: 0.58, row, lines: max(map(kinds, "lines")) ?? 4, btnBase: 0.3, btnStep: 0.42, isInRow: isPaired };
}

/** Screen height of the papan (posts to title) for text scale u. */
export const panelTall = ({ base, h }: PanelShape, u: number) => SX * (base + h + 0.3) * u;
