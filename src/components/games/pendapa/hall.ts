import * as THREE from "three";
import { makeBlock, makeBoard, makeRisoMaterial, makeTextSprite, makeTree, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at, FACE, FLOOR, GATE_R, TEXT, WIDE } from "./layout";
import type { Labels } from "./types";

/**
 * The open village pendapa: teak floor on a stone plinth, three carved
 * saka pillars on stone umpak with beams along the back, two trees, the
 * regol gate at the front, the woven packing mat and the speaking gong.
 */

const TEAK = "#d9b98a";
const WOOD = "#8a5a36";
const SAKA_H = 2.3;

/** Remembers a text sprite's size before the portrait factor, so `restyle` can resize it later. */
export const sized = <T extends THREE.Sprite>(s: T, base: number) => {
  s.userData.base = base;
  return s;
};

/** Resizes every remembered text sprite under `root` to its base size × `ui` (keeping its proportions). */
export const restyle = (root: THREE.Object3D, ui: number) =>
  root.traverse((o) => {
    const base = o.userData.base;
    if (!(o instanceof THREE.Sprite) || typeof base !== "number") return;
    o.scale.set((base * ui * o.scale.x) / o.scale.y, base * ui, 1);
  });

export const signSprite = (text: string, palette: GamePalette, bg: string, fg: string, base: number, ui = 1) => {
  const s = sized(makeTextSprite(text, { color: fg, background: bg, border: palette.ink, size: base * ui }), base);
  s.material.depthTest = false;
  s.renderOrder = 7;
  return s;
};

function pillar(x: number, z: number, palette: GamePalette) {
  const group = new THREE.Group();
  const umpak = makeBlock(0.5, 0.22, 0.5, { color: palette.inkSoft, halftone: 0.45 }, 0.08);
  const saka = makeBlock(0.26, SAKA_H, 0.26, { color: WOOD, halftone: 0.35 }, 0.04);
  saka.position.y = 0.2;
  const cap = makeBlock(0.42, 0.14, 0.42, { color: palette.soga, halftone: 0.3 }, 0.04);
  cap.position.y = SAKA_H + 0.12;
  group.add(umpak, saka, cap);
  group.position.set(x, 0, z);
  return group;
}

function beams(palette: GamePalette) {
  const e = FLOOR - 0.8;
  const back = makeBlock(e + 0.3, 0.16, 0.2, { color: palette.soga, halftone: 0.3 }, 0.04);
  back.position.set((e - 0.4) / 2, SAKA_H + 0.06, -0.2);
  const side = makeBlock(0.2, 0.16, e + 0.3, { color: palette.soga, halftone: 0.3 }, 0.04);
  side.position.set(-0.2, SAKA_H + 0.06, (e - 0.4) / 2);
  return [back, side];
}

function gate(palette: GamePalette) {
  const group = new THREE.Group();
  const posts = [-1.15, 1.15].map((h) => {
    const p = makeBlock(0.3, 1.22, 0.3, { color: palette.clay, halftone: 0.4 }, 0.05);
    p.position.copy(at(GATE_R, h, -0.62));
    return p;
  });
  const lintel = makeBlock(2.7, 0.16, 0.34, { color: palette.soga, halftone: 0.3 }, 0.04);
  lintel.rotation.y = FACE;
  lintel.position.copy(at(GATE_R, 0, 0.6));
  group.add(...posts, lintel);
  return group;
}

/** The gong on its frame: striking it speaks the sentence laid in the slots. */
export function makeGong(labels: Labels, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { gong: true });
  const frame = new THREE.Group();
  frame.rotation.y = FACE;
  const posts = [-0.5, 0.5].map((x) => {
    const p = makeBlock(0.12, 1.0, 0.12, { color: WOOD, halftone: 0.35 }, 0.03);
    p.position.x = x;
    return p;
  });
  const bar = makeBlock(1.2, 0.12, 0.14, { color: palette.soga, halftone: 0.3 }, 0.03);
  bar.position.y = 1.0;
  const gold = makeRisoMaterial({ color: palette.gold, metalness: 0.55, roughness: 0.35, halftone: 0.2 });
  const disc = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 28), gold));
  disc.rotation.x = Math.PI / 2;
  const boss = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), gold));
  boss.position.z = 0.05;
  const swing = new THREE.Group();
  swing.position.y = 0.6;
  swing.add(disc, boss);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hit.position.y = 0.7;
  frame.add(...posts, bar, swing, hit);
  const sign = signSprite(labels.gongSign, palette, palette.nila, palette.paper, TEXT.sign);
  sign.position.y = WIDE.gongSignY;
  group.add(frame, sign);
  const ring = { t: 9 };
  return {
    group,
    sign,
    strike: () => (ring.t = 0),
    tick: (dt: number) => {
      ring.t += dt;
      swing.rotation.x = Math.sin(ring.t * 14) * Math.exp(-ring.t * 3) * 0.35;
    },
  };
}

/** The hall: its floor (moved and grown in portrait), the woven mat, and scenery that portrait drops. */
export function buildPendapa(palette: GamePalette) {
  const group = new THREE.Group();
  const floor = makeBoard(FLOOR, FLOOR, TEAK, palette.clay);
  const scenery = new THREE.Group();
  const e = FLOOR - 0.8;
  scenery.add(pillar(-0.2, -0.2, palette), pillar(-0.2, e, palette), pillar(e, -0.2, palette), ...beams(palette));
  const treeSpots: [number, number][] = [
    [-1.6, 3.6],
    [3.6, -1.6],
  ];
  treeSpots.forEach(([x, z]) => {
    const pot = makeBlock(0.55, 0.95, 0.55, { color: palette.clay, halftone: 0.4 }, 0.08);
    pot.position.set(x, -0.9, z);
    const tree = makeTree(palette.sage, palette.clay, 2.0);
    tree.position.set(x, 0.05, z);
    scenery.add(pot, tree);
  });
  const mat = makeBlock(2.9, 0.04, 1.7, { color: "#d8b77c", halftone: 0.45 }, 0.08);
  mat.rotation.y = FACE;
  scenery.add(gate(palette));
  group.add(floor, scenery, mat);
  /** Puts the floor's centre at `center`, grown by `scale` (1 = the 7 × 7 pendapa). */
  const placeFloor = (center: THREE.Vector3, scale: number) => {
    const mid = (FLOOR - 1) / 2;
    floor.scale.set(scale, 1, scale);
    floor.position.set(center.x - mid * scale, 0, center.z - mid * scale);
  };
  return { group, scenery, mat, placeFloor };
}
