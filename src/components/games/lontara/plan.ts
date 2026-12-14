import * as THREE from "three";
import { flatMap, map, max, min } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands in the site frame. The site group is turned 45°,
 * so local x runs straight across the screen and a point at height y and
 * depth z shows at sy = SY·y − SZ·z. The sign rack stands at the back, the
 * spelling leaves lie on the mat in front, each with its reverse entry in
 * front of it; Puang Sitti's desk stands right of the rows (or below them),
 * its Uji and Mustahil chests in front of it. On tall canvases (and crowded
 * rows) sign names and entries alternate in two tiers.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { name: 0.3, spell: 0.4, entry: 0.32, title: 0.42, line: 0.32, button: 0.36, dots: 0.42 };
export const MIN_SIZE = 0.3;
/** Height of a sign's glyph tile at text scale 1 (it grows with the text, up to half as big again). */
export const GLYPH = 0.74;
export const STAND = 0.36;
export const SIGN_Z = -1.6;
export const CARD_Z = 1.4;
export const CARD = { w: 0.9, d: 0.62 };
export const BUTTON_D = 0.72;

/** Widths of the level's texts at text scale 1, and the largest rows. */
export interface Dims {
  name: number;
  spell: number;
  entry: number;
  board: number;
  button: number;
  signs: number;
  spellings: number;
  shift: number;
  endless: "right" | "both" | "none";
}

export interface PlanChoice {
  k: number;
  stagger: boolean;
  below: boolean;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const tier = (i: number, stagger: boolean) => (stagger ? i % 2 : 0);

export function makePlan(d: Dims, c: PlanChoice) {
  const { k, below } = c;
  const h = (s: number) => s * k;
  const label = Math.max(d.name, d.entry) * k + 0.25;
  // Labels alternate in two tiers only when they would not fit side by side.
  const stagger = c.stagger && label > 1.1;
  const glyph = GLYPH * Math.min(k, 1.5);
  const floor = Math.max(glyph + 0.3, d.spell * k + 0.3);
  const dx = Math.max(floor, stagger ? label / 2 + 0.12 : Math.max(c.stagger ? 1.1 : 1.3, label));
  const slot = (i: number, n: number) => (i - (n - 1) / 2) * dx;
  const sign = (i: number, n: number) => v3(slot(i, n) + d.shift * dx, 0, SIGN_Z);
  const card = (j: number, m: number) => v3(slot(j, m), 0, CARD_Z);
  const glyphY = STAND + glyph / 2 + 0.04;
  const nameY = (i: number) => STAND + glyph + 0.12 + h(SIZE.name) / 2 + (tier(i, stagger) * (h(SIZE.name) + 0.06)) / SY;
  const spellY = 0.12 + h(SIZE.spell) / 2;
  /** Entry chip depth in front of its leaf (lower on screen), by tier. */
  const entryDz = (j: number) => CARD.d / 2 + (0.1 + h(SIZE.entry) / 2 + tier(j, stagger) * (h(SIZE.entry) + 0.06)) / SZ;
  const dotsDx = 0.8 * dx;
  const xs = [sign(0, d.signs).x, sign(d.signs - 1, d.signs).x, card(0, d.spellings).x, card(d.spellings - 1, d.spellings).x];
  const x0 = (min(xs) ?? 0) - CARD.w / 2 - (d.endless === "both" ? dotsDx : 0);
  const x1 = (max(xs) ?? 0) + CARD.w / 2 + (d.endless === "none" ? 0 : dotsDx);

  const buttonW = Math.max(1.3, d.button * k + 0.35);
  const textW = d.board * k;
  const boardW = Math.max(2.6, textW + 0.6, 2 * buttonW + 0.3);
  const lineY = map([0, 1, 2], (i) => 0.62 + (2 - i) * (h(SIZE.line) + 0.12) + (i === 0 ? 0.06 : 0));
  const top = lineY[0] + h(SIZE.title) / 2;
  const entriesLow = -SZ * (CARD_Z + entryDz(stagger ? 1 : 0)) - h(SIZE.entry) / 2;
  // Below: the desk's top line sits under the lowest entry chip on screen.
  const boardZ = below ? Math.max(CARD_Z + entryDz(1) + 0.9, (SY * top - entriesLow + 0.25) / SZ) : -0.2;
  const board = v3(below ? (x0 + x1) / 2 : x1 + 0.75 + boardW / 2, 0, boardZ);
  const buttonZ = board.z + 0.45 + BUTTON_D / 2 + 0.55;
  const uji = v3(board.x + buttonW / 2 + 0.15, 0, buttonZ);
  const mustahil = v3(board.x - buttonW / 2 - 0.15, 0, buttonZ);
  const signY = 0.5 + h(SIZE.button) / 2;

  /** Screen rectangles of everything the camera must keep in view (the widest rows of the level). */
  const box = (): ScreenBox => {
    const pt = (p: THREE.Vector3, hw = 0, hh = 0) => {
      const sy = SY * p.y - SZ * p.z;
      return [
        { sx: p.x - hw, sy: sy - hh },
        { sx: p.x + hw, sy: sy + hh },
      ];
    };
    const ends = [x0 + CARD.w / 2, x1 - CARD.w / 2];
    const pts = [
      ...flatMap(ends, (x) => pt(v3(x, nameY(1), SIGN_Z), h(d.name) / 2, h(SIZE.name) / 2)),
      ...flatMap(ends, (x) => pt(v3(x, 0, SIGN_Z), 0.45)),
      ...flatMap(ends, (x) => pt(v3(x, 0, CARD_Z + entryDz(1)), h(d.entry) / 2, h(SIZE.entry) / 2)),
      ...flatMap([-1, 1], (e) => pt(v3(board.x + (e * boardW) / 2, 0, board.z + 0.45))),
      ...pt(v3(board.x, lineY[0], board.z), textW / 2, h(SIZE.title) / 2),
      ...flatMap([uji, mustahil], (b) => [...pt(v3(b.x, 0, b.z + BUTTON_D / 2), buttonW / 2), ...pt(v3(b.x, signY, b.z), buttonW / 2, h(SIZE.button) / 2)]),
    ];
    return { sx0: min(map(pts, "sx")) ?? -5, sx1: max(map(pts, "sx")) ?? 5, sy0: min(map(pts, "sy")) ?? -3, sy1: max(map(pts, "sy")) ?? 3 };
  };

  const right = below ? x1 : board.x + boardW / 2;
  const scenery = { x0: Math.min(x0, board.x - boardW / 2) - 1.2, x1: right + 1.2, z0: SIGN_Z - 1.4, z1: Math.max(buttonZ, CARD_Z + entryDz(1)) + 1.0 };
  return { ...c, stagger, dx, sign, card, glyph, glyphY, nameY, spellY, entryDz, dotsDx, x0, x1, board, boardW, lineY, uji, mustahil, buttonW, signY, scenery, box: box() };
}

export type Plan = ReturnType<typeof makePlan>;
