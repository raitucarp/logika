import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeGrace, makeOma, makeRio } from "./people";

/**
 * The kolintang studio around the pieces (site frame, never framed by the
 * camera): a floor of wooden planks, a full melody kolintang on its carved
 * resonator box at the back with mallets on top, a Minahasa stilt house,
 * pots of Tomohon flowers, a shade tree, Mount Lokon with its open crater
 * on the horizon, and the cast: Rio behind his songbook, Oma Tine beside
 * the counter-card, Nona Grace by the plaques.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

const PLANK = "#c79a66";
const SEAM = "#9c7246";
const TEAK = "#5e3720";
const BAR = "#d9a85a";
const FLOWERS = ["#d9534f", "#f0c24b", "#e889b5", "#f6f0e4"];

/** The big melody kolintang: a carved box with bars getting shorter to the right. */
function bigKolintang(width: number, palette: GamePalette) {
  const group = new THREE.Group();
  const box = makeBlock(width, 0.42, 0.9, { color: TEAK, halftone: 0.4 }, 0.08);
  box.position.y = 0.3;
  const band = makeBlock(width + 0.04, 0.08, 0.94, { color: palette.soga, halftone: 0.3 }, 0.03);
  band.position.y = 0.5;
  const barCount = 12;
  const barGeometry = new THREE.BoxGeometry(width / (barCount + 2), 0.05, 1);
  const barMaterial = makeRisoMaterial({ color: BAR, halftone: 0.3 });
  const createBar = (index: number) => {
    const bar = shadowed(new THREE.Mesh(barGeometry, barMaterial));
    bar.scale.z = 0.8 - index * 0.035;
    bar.position.set(-width / 2 + (index + 1.5) * (width / (barCount + 2)) * 1.0, 0.76, 0);
    return bar;
  };
  const bars = map(range(barCount), createBar);
  group.add(box, band, ...bars);
  return group;
}

function stiltHouse(palette: GamePalette) {
  const group = new THREE.Group();
  const body = makeBlock(1.6, 0.9, 1.2, { color: "#8a5a34", halftone: 0.4 }, 0.04);
  body.position.y = 0.7;
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.8, 4), makeRisoMaterial({ color: palette.ink, halftone: 0.4 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.05, 1, 0.8);
  roof.position.y = 2;
  const stiltGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6);
  const stiltMaterial = makeRisoMaterial({ color: TEAK });
  const createStilt = (x: number) => {
    const mesh = new THREE.Mesh(stiltGeometry, stiltMaterial);
    mesh.position.set(x, 0.35, 0.5);
    return mesh;
  };
  const stilts = map([-0.7, 0.7], createStilt);
  group.add(body, roof, ...stilts);
  return shadowed(group);
}

function flowerPot(index: number) {
  const group = new THREE.Group();
  const pot = makeBlock(0.34, 0.26, 0.34, { color: "#b4643c", halftone: 0.4 }, 0.05);
  const bloom = shadowed(
    new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), makeRisoMaterial({ color: FLOWERS[index % 4], halftone: 0.5 }))
  );
  bloom.position.y = 0.38;
  bloom.scale.y = 0.75;
  group.add(pot, bloom);
  return group;
}

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const { inkSoft, sage } = palette;
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = bounds;
  const centerX = (x0 + x1) / 2;
  const width = x1 - x0;
  const floor = makeBlock(width, 0.14, z1 - z0, { color: PLANK, halftone: 0.3, hasGrid: true, gridColor: SEAM }, 0.05);
  floor.position.set(centerX, -0.16, (z0 + z1) / 2);
  const kolintang = bigKolintang(Math.min(width * 0.55, 6), palette);
  kolintang.position.set(centerX, 0, z0 - 0.9);
  const house = stiltHouse(palette);
  house.position.set(x0 - 0.6, -0.2, z0 - 1.6);
  const lokon = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.2, 24, 1, true), makeRisoMaterial({ color: "#6f8a6a", halftone: 0.5 }))
  );
  lokon.position.set(x1 + 1.5, 1.2, z0 - 6.5);
  const crater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.0, 0.2, 18),
    makeRisoMaterial({ color: inkSoft, halftone: 0.6 })
  );
  crater.position.set(x1 + 1.5, 2.55, z0 - 6.5);
  const createPot = (index: number) => {
    const pot = flowerPot(index);
    pot.position.set(index < 2 ? x0 + 0.35 : x1 - 0.35, 0, index % 2 === 0 ? z0 + 0.3 : z1 - 0.35);
    return pot;
  };
  const pots = map(range(4), createPot);
  const tree = makeTree(sage, TEAK, 2.2);
  tree.position.set(x1 + 0.7, -0.2, z0 - 0.4);
  const rio = makeRio(palette);
  rio.position.set(x0 + 0.3, 0, z0 + 0.9);
  const oma = makeOma(palette);
  oma.position.set(x0 + 0.35, 0, z1 - 1.2);
  const grace = makeGrace(palette);
  grace.position.set(x1 - 0.4, 0, (z0 + z1) / 2);
  group.add(floor, kolintang, house, lokon, crater, tree, rio, oma, grace, ...pots);
  group.traverse(setNoFrame);

  const tick = (elapsed: number) => {
    rio.rotation.y = 0.6 + Math.sin(elapsed * 0.8) * 0.25;
    rio.position.y = Math.abs(Math.sin(elapsed * 2.2)) * 0.03;
    oma.rotation.y = 0.9 + Math.sin(elapsed * 0.5) * 0.2;
    grace.rotation.y = -0.7 + Math.sin(elapsed * 0.9 + 1) * 0.3;
    const setRotationY = ({ rotation }: THREE.Group, index: number) =>
      (rotation.y = Math.sin(elapsed * 0.6 + index) * 0.1);
    pots.forEach(setRotationY);
  };
  return { group, tick, rio, oma, grace };
}
