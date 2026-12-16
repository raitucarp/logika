import * as THREE from "three";
import { makeBlock, makeMarker, makeRisoMaterial, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { makeCornerMarks, makeSills } from "./floor-parts";
import { FLOOR, SIZE, type FloorPlan } from "./plan";
import { hitBox, label, retext } from "./sprites";
import type { Textures } from "./textures";

/**
 * The square floor of the house under construction: a dark wooden deck
 * framed by sill beams, corner marks for laying panels, a top of m × m tiles (or dominoes when the tiles are paired, with the
 * leftover tile drawn in), translucent overlays for the overlap (gold, over
 * both panels) and the two bare corners (green, on the floor), halving
 * lines for the pairing, pulsing rings for picked pieces, a ghost panel for
 * the hovered corner, and the two signs behind the floor. The board (all
 * but the signs) zooms as one piece when a cut turns the overlap into the
 * new floor. Overlays are unit planes scaled to size by `view-floor.ts`.
 */

export const DECK = "#6b4a2e";
export const TILE = "#f1dfb4";
export const TILE_ALT = "#e2c48e";
export const TILE_LINE = "#6e4c2a";

function flat(color: string, opacity: number, y: number) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.renderOrder = 3;
  mesh.visible = false;
  return mesh;
}

function bar(color: string) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.06), new THREE.MeshBasicMaterial({ color }));
  mesh.visible = false;
  return mesh;
}

export function makeFloorZone(plan: FloorPlan, palette: GamePalette, textures: Textures) {
  const group = new THREE.Group();
  const F = FLOOR;
  const deck = makeBlock(F + 0.36, 0.25, F + 0.36, { color: DECK, halftone: 0.35 }, 0.08);
  deck.position.y = -0.3;
  const sills = makeSills(F);
  const corners = makeCornerMarks(F, palette.soga);
  const topMat = makeRisoMaterial({ color: "#ffffff", halftone: 0.12 });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(F, F), topMat);
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.006;
  top.receiveShadow = true;
  const holder = pickable(new THREE.Group(), { floor: true });
  holder.add(hitBox(F, 0.05, F));

  const overlap = flat(palette.gold, 0.5, 0.215);
  const bare = [flat(palette.sage, 0.55, 0.012), flat(palette.sage, 0.55, 0.012)];
  const lines = [bar(palette.ink), bar(palette.ink)];
  lines[1].rotation.y = Math.PI / 2;
  const rings = { overlap: makeMarker(palette.gold, 0.5), bare: makeMarker(palette.nila, 0.5), hover: makeMarker(palette.ink, 0.5) };
  rings.overlap.position.y = 0.23;
  rings.bare.position.y = 0.03;
  rings.hover.position.y = 0.24;
  Object.values(rings).forEach((r) => (r.visible = false));
  const ghostMat = new THREE.MeshBasicMaterial({ color: palette.soga, transparent: true, opacity: 0.28, depthWrite: false });
  const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1), ghostMat);
  ghost.position.y = 0.05;
  ghost.visible = false;

  const style = (border: string) => ({ color: palette.ink, background: palette.paper, border, size: SIZE.sign });
  const signs = [label(" ", style(palette.soga)), label(" ", style(palette.gold))];
  signs.forEach((s, i) => {
    s.scale.multiplyScalar(plan.k);
    s.userData.k = plan.k;
    s.position.set(0, plan.signs[i].y, plan.signs[i].z);
  });
  const board = addAll(new THREE.Group(), deck, ...sills, ...corners.marks, top, holder, overlap, ...bare, ...lines, rings.overlap, rings.bare, rings.hover, ghost);
  addAll(group, board, ...signs);

  const shown = { tiles: "", signs: ["", ""] };
  /** Floor tiles: `m` per side, drawn plain or as dominoes. */
  const setTiles = (m: number, pairs: boolean) => {
    const key = `${m}|${pairs}`;
    if (key === shown.tiles) return;
    shown.tiles = key;
    topMat.map = textures.get(m, { base: TILE, alt: TILE_ALT, line: TILE_LINE, pairs, odd: palette.soga });
    topMat.needsUpdate = true;
  };
  const setSign = (i: 0 | 1, text: string | null) => {
    signs[i].visible = text !== null;
    if (text === null || text === shown.signs[i]) return;
    shown.signs[i] = text;
    retext(signs[i], text, style(i === 0 ? palette.soga : palette.gold));
  };
  /** Place a unit overlay (a flat plane) as a square of side `s` centred at (x, z). */
  const square = (mesh: THREE.Object3D, s: number | null, x = 0, z = 0) => {
    mesh.visible = s !== null && s > 0;
    if (s !== null && s > 0) {
      mesh.scale.set(s, s, 1);
      mesh.position.x = x;
      mesh.position.z = z;
    }
  };
  /** A ring around a square of side `s` (or hidden). */
  const ring = (r: THREE.Mesh, s: number | null, x = 0, z = 0) => {
    r.visible = s !== null && s > 0;
    if (s !== null && s > 0) {
      r.scale.setScalar(Math.max(0.3, s * 0.72) / 0.5);
      r.position.x = x;
      r.position.z = z;
    }
  };
  /** Halving lines through the middle of a square of side `s` centred at (x, z), at height y. */
  const setLines = (s: number | null, x = 0, z = 0, y = 0.02) =>
    lines.forEach((l) => {
      l.visible = s !== null;
      l.scale.x = s ?? 1;
      l.position.set(x, y, z);
    });
  const setGhost = (s: number | null, x = 0, z = 0) => {
    ghost.visible = s !== null;
    if (s !== null) {
      ghost.scale.set(s, 1, s);
      ghost.position.set(x, 0.05, z);
    }
  };

  return { group, board, holder, overlap, bare, rings, corners, setTiles, setSign, square, ring, setLines, setGhost };
}

export type FloorZone = ReturnType<typeof makeFloorZone>;
