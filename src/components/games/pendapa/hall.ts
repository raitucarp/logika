import * as THREE from "three";
import { makeBlock, makeBoard, makeRisoMaterial, makeTree, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { at, FACE, FLOOR, GATE_DEPTH, TEXT, WIDE } from "./layout";
import { signSprite } from "./signs";
import type { Labels } from "./types";

/**
 * The open village pendapa: teak floor on a stone plinth, three carved
 * saka pillars on stone umpak with beams along the back, two trees, the
 * regol gate at the front, the woven packing mat and the speaking gong.
 */

const TEAK = "#d9b98a";
const WOOD = "#8a5a36";
const SAKA_HEIGHT = 2.3;

function pillar(x: number, z: number, palette: GamePalette) {
  const { inkSoft, soga } = palette;
  const group = new THREE.Group();
  const umpak = makeBlock(0.5, 0.22, 0.5, { color: inkSoft, halftone: 0.45 }, 0.08);
  const saka = makeBlock(0.26, SAKA_HEIGHT, 0.26, { color: WOOD, halftone: 0.35 }, 0.04);
  saka.position.y = 0.2;
  const cap = makeBlock(0.42, 0.14, 0.42, { color: soga, halftone: 0.3 }, 0.04);
  cap.position.y = SAKA_HEIGHT + 0.12;
  group.add(umpak, saka, cap);
  group.position.set(x, 0, z);
  return group;
}

function beams(palette: GamePalette) {
  const { soga } = palette;
  const edge = FLOOR - 0.8;
  const back = makeBlock(edge + 0.3, 0.16, 0.2, { color: soga, halftone: 0.3 }, 0.04);
  back.position.set((edge - 0.4) / 2, SAKA_HEIGHT + 0.06, -0.2);
  const side = makeBlock(0.2, 0.16, edge + 0.3, { color: soga, halftone: 0.3 }, 0.04);
  side.position.set(-0.2, SAKA_HEIGHT + 0.06, (edge - 0.4) / 2);
  return [back, side];
}

function gate(palette: GamePalette) {
  const { clay, soga } = palette;
  const group = new THREE.Group();
  const createGatePost = (height: number) => {
    const block = makeBlock(0.3, 1.22, 0.3, { color: clay, halftone: 0.4 }, 0.05);
    block.position.copy(at(GATE_DEPTH, height, -0.62));
    return block;
  };
  const posts = [-1.15, 1.15].map(createGatePost);
  const lintel = makeBlock(2.7, 0.16, 0.34, { color: soga, halftone: 0.3 }, 0.04);
  lintel.rotation.y = FACE;
  lintel.position.copy(at(GATE_DEPTH, 0, 0.6));
  group.add(...posts, lintel);
  return group;
}

const createGongPost = (x: number) => {
  const block = makeBlock(0.12, 1.0, 0.12, { color: WOOD, halftone: 0.35 }, 0.03);
  block.position.x = x;
  return block;
};

/** The gong on its frame: striking it speaks the sentence laid in the slots. */
export function makeGong(labels: Labels, palette: GamePalette) {
  const { soga, nila, paper } = palette;
  const group = pickable(new THREE.Group(), { gong: true });
  const frame = new THREE.Group();
  frame.rotation.y = FACE;
  const posts = [-0.5, 0.5].map(createGongPost);
  const bar = makeBlock(1.2, 0.12, 0.14, { color: soga, halftone: 0.3 }, 0.03);
  bar.position.y = 1.0;
  const gold = makeRisoMaterial({ color: palette.gold, metalness: 0.55, roughness: 0.35, halftone: 0.2 });
  const disc = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 28), gold));
  disc.rotation.x = Math.PI / 2;
  const boss = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), gold));
  boss.position.z = 0.05;
  const swing = new THREE.Group();
  swing.position.y = 0.6;
  swing.add(disc, boss);
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.4, 0.8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.y = 0.7;
  frame.add(...posts, bar, swing, hit);
  const sign = signSprite(labels.gongSign, palette, nila, paper, TEXT.sign);
  sign.position.y = WIDE.gongSignY;
  group.add(frame, sign);
  const ring = { age: 9 };
  return {
    group,
    sign,
    strike: () => (ring.age = 0),
    tick: (deltaSeconds: number) => {
      ring.age += deltaSeconds;
      swing.rotation.x = Math.sin(ring.age * 14) * Math.exp(-ring.age * 3) * 0.35;
    },
  };
}

/** The hall: its floor (moved and grown in portrait), the woven mat, and scenery that portrait drops. */
export function buildPendapa(palette: GamePalette) {
  const { clay, sage } = palette;
  const group = new THREE.Group();
  const floor = makeBoard(FLOOR, FLOOR, TEAK, clay);
  const scenery = new THREE.Group();
  const edge = FLOOR - 0.8;
  scenery.add(pillar(-0.2, -0.2, palette), pillar(-0.2, edge, palette), pillar(edge, -0.2, palette), ...beams(palette));
  const treeSpots: [number, number][] = [
    [-1.6, 3.6],
    [3.6, -1.6],
  ];
  const plantPottedTree = ([x, z]: [number, number]) => {
    const pot = makeBlock(0.55, 0.95, 0.55, { color: clay, halftone: 0.4 }, 0.08);
    pot.position.set(x, -0.9, z);
    const tree = makeTree(sage, clay, 2.0);
    tree.position.set(x, 0.05, z);
    scenery.add(pot, tree);
  };
  treeSpots.forEach(plantPottedTree);
  const material = makeBlock(2.9, 0.04, 1.7, { color: "#d8b77c", halftone: 0.45 }, 0.08);
  material.rotation.y = FACE;
  scenery.add(gate(palette));
  group.add(floor, scenery, material);
  /** Puts the floor's centre at `center`, grown by `scale` (1 = the 7 × 7 pendapa). */
  const placeFloor = (center: THREE.Vector3, scale: number) => {
    const mid = (FLOOR - 1) / 2;
    floor.scale.set(scale, 1, scale);
    floor.position.set(center.x - mid * scale, 0, center.z - mid * scale);
  };
  return { group, scenery, material, placeFloor };
}
