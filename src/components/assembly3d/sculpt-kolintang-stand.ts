import * as THREE from "three";
import { filter, flatMap, forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { rod } from "./sculpt-suar-mats";
import { BEATS, BOOK, SONGS } from "./sculpt-kolintang-example";
import { BAR_GAP, BAR_T, BAR_W, barLength, barX, rowY, rowZ, type KolintangMats } from "./sculpt-kolintang-mats";

const ROW_W = BEATS * BAR_GAP + 0.12;
const cells = flatMap(range(1, SONGS + 1), (k) => map(range(1, BEATS + 1), (n) => ({ k, n })));

/** One resonator trough of dark wood with two red rope rails on top, for a row of bars at height y and depth z. */
function trough(mats: KolintangMats, y: number, z: number, top: THREE.Material) {
  const g = new THREE.Group();
  g.add(place(new THREE.BoxGeometry(ROW_W, 0.16, 0.22), mats.darkTeak, 0, y - 0.1, z));
  g.add(place(new THREE.BoxGeometry(ROW_W + 0.02, 0.02, 0.24), top, 0, y - 0.02, z));
  forEach([-1, 1], (s) => g.add(rod(mats.rope, new THREE.Vector3(-ROW_W / 2, y, z + s * 0.07), new THREE.Vector3(ROW_W / 2, y, z + s * 0.07), 0.008)));
  return g;
}

/**
 * Step 1 · the tiered stand: one resonator trough per song of Rio's book, each row a little higher and further
 * back, on carved legs; the rows go on behind (the book never ends), so the last trough is left open.
 */
export function makeKolintangStand(mats: KolintangMats) {
  const g = new THREE.Group();
  forEach(range(1, SONGS + 1), (k) => {
    g.add(trough(mats, rowY(k), rowZ(k), mats.teak));
    forEach([-1, 1], (s) => {
      const h = rowY(k) - 0.18;
      g.add(place(new THREE.BoxGeometry(0.05, h, 0.05), mats.darkTeak, (s * ROW_W) / 2 - s * 0.04, h / 2, rowZ(k)));
    });
  });
  forEach([-1, 1], (s) => g.add(rod(mats.teak, new THREE.Vector3((s * ROW_W) / 2, 0.12, rowZ(1)), new THREE.Vector3((s * ROW_W) / 2, 0.12, rowZ(SONGS)), 0.02)));
  return g;
}

/** A bar of song row k at beat n, lying across the two rails. */
const barAt = (mat: THREE.Material, k: number, n: number, lift = 0, scale = 1) =>
  place(new THREE.BoxGeometry(BAR_W * scale, BAR_T, barLength(n) * scale), mat, barX(n), rowY(k) + BAR_T / 2 + 0.005 + lift, rowZ(k));

/** Step 2 · the bars, all of dark wood still: SONGS rows of BEATS bars, song k on row k, beat n at place n. */
export function makeKolintangBars(mats: KolintangMats) {
  const g = new THREE.Group();
  forEach(cells, ({ k, n }) => g.add(barAt(mats.barDark, k, n)));
  return g;
}

/** Step 3 · Rio's songs laid on the bars: a light cempaka face on every beat the song strikes (1); rests stay dark (0). */
export function makeStrikeFaces(mats: KolintangMats) {
  const g = new THREE.Group();
  forEach(filter(cells, ({ k, n }) => BOOK[k - 1]?.[n - 1] === 1), ({ k, n }) => g.add(barAt(mats.cempaka, k, n, 0.008, 0.98)));
  return g;
}

/** Step 4 · the diagonal: a glowing gold frame round bar n of song n, s₁(1), s₂(2), …, joined by a gold thread. */
export function makeDiagonalGlow(mats: KolintangMats) {
  const g = new THREE.Group();
  const pins = map(range(1, SONGS + 1), (k) => new THREE.Vector3(barX(k), rowY(k) + BAR_T + 0.03, rowZ(k)));
  forEach(range(1, SONGS + 1), (k) => {
    const y = rowY(k) + BAR_T + 0.012;
    const len = barLength(k) + 0.03;
    forEach([-1, 1], (s) => {
      g.add(place(new THREE.BoxGeometry(BAR_W + 0.04, 0.012, 0.012), mats.glow, barX(k), y, rowZ(k) + (s * len) / 2));
      g.add(place(new THREE.BoxGeometry(0.012, 0.012, len), mats.glow, barX(k) + (s * (BAR_W + 0.04)) / 2, y, rowZ(k)));
    });
  });
  forEach(range(1, SONGS), (i) => g.add(rod(mats.gold, pins[i - 1], pins[i], 0.006)));
  return g;
}
