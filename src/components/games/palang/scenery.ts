import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeKebayaHouse } from "./houses";
import { makeBabe, makeJali, makeOndel, makeRomlah } from "./people";

type Index = 0 | 1;

/**
 * The kampung square around the table (site frame, never framed by the
 * camera): packed earth with a woven mat under the table, two rumah kebaya
 * behind it, Setu Babakan's water beyond, the bamboo palang pintu gate a
 * procession must pass, kembang kelapa poles, shade trees, an ondel-ondel
 * pair, and the cast: Babe Sanip by the lists, Mpok Romlah at the front
 * holding her stack of lists, Bang Jali by the plaques.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

const EARTH = "#d8c29a";
const MATERIAL = "#e6d3a6";
const BAMBOO = "#c7a85a";
const BLOOMS = ["#d9534f", "#f0c24b", "#3f8f6b"];

/** Kembang kelapa: a pole wrapped in bright paper fronds. */
function kembangKelapa(index: number) {
  const group = new THREE.Group();
  const pole = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.5, 6), makeRisoMaterial({ color: BAMBOO }))
  );
  pole.position.y = 0.75;
  const createFrond = (bloom: string, position: number) => {
    const mesh = shadowed(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.17 - position * 0.03, 8, 6),
        makeRisoMaterial({ color: BLOOMS[(index + position) % 3] ?? bloom, halftone: 0.5 })
      )
    );
    mesh.position.y = 1.25 + position * 0.2;
    mesh.scale.y = 0.7;
    return mesh;
  };
  const fronds = map(BLOOMS, createFrond);
  group.add(pole, ...fronds);
  return group;
}

/** The bamboo palang (door bar) that the groom's jawara must open with pantun and silat. */
function palangGate(palette: GamePalette) {
  const group = new THREE.Group();
  const geometry = new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8);
  const material = makeRisoMaterial({ color: BAMBOO, halftone: 0.3 });
  const createMesh = (x: number) => {
    const mesh = shadowed(new THREE.Mesh(geometry, material));
    mesh.position.set(x, 0.65, 0);
    return mesh;
  };
  const posts = map([-0.9, 0.9], createMesh);
  const bar = makeBlock(2, 0.08, 0.08, { color: palette.soga, halftone: 0.3 }, 0.03);
  bar.position.y = 0.95;
  group.add(...posts, bar);
  return group;
}

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = bounds;
  const centerX = (x0 + x1) / 2;
  const width = x1 - x0;
  const ground = makeBlock(width + 6, 0.14, z1 - z0 + 5.2, { color: EARTH, halftone: 0.3 }, 0.05);
  ground.position.set(centerX, -0.2, (z0 + z1) / 2 - 1.6);
  const material = makeBlock(
    width,
    0.04,
    z1 - z0,
    { color: MATERIAL, halftone: 0.25, hasGrid: true, gridColor: "#b99a62" },
    0.03
  );
  material.position.set(centerX, -0.08, (z0 + z1) / 2);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(width + 8, 3.2), makeWaterMaterial("#2f6f7a", "#7fb6b0"));
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(centerX, -0.12, z0 - 5.8);
  const createHouse = (side: number, index: Index) => {
    const kebayaHouse = makeKebayaHouse(palette, index === 0 ? "#e9d9a6" : "#9cc08a");
    kebayaHouse.position.set(centerX + side * Math.min(width * 0.28, 3.2), -0.14, z0 - 1.6);
    return kebayaHouse;
  };
  const houses = map([-1, 1], createHouse);
  const gate = palangGate(palette);
  gate.position.set(centerX, -0.14, z0 - 0.5);
  const createPole = (index: number) => {
    const group = kembangKelapa(index);
    group.position.set(centerX + (index === 0 ? -1.3 : 1.3), -0.14, z0 - 0.45);
    return group;
  };
  const poles = map([0, 1], createPole);
  const createTree = (x: number, index: Index) => {
    const tree = makeTree(palette.sage, "#5e3720", 2.2 - index * 0.3);
    tree.position.set(x, -0.14, z0 - 0.8 + index * 0.6);
    return tree;
  };
  const trees = map([x0 - 0.8, x1 + 0.8], createTree);
  const ondel = [makeOndel("#c8432f", "#2f6b4e", palette), makeOndel("#f4efe2", "#b8432f", palette)];
  ondel[0].position.set(x0 - 0.6, -0.14, (z0 + z1) / 2);
  ondel[1].position.set(x0 - 0.7, -0.14, (z0 + z1) / 2 + 1.2);
  const babe = makeBabe(palette);
  babe.position.set(x0 + 0.3, -0.06, z0 + 1);
  const romlah = makeRomlah(palette);
  romlah.position.set(x0 + 0.35, -0.06, z1 - 1);
  const jali = makeJali(palette);
  jali.position.set(x1 - 0.4, -0.06, (z0 + z1) / 2);
  group.add(ground, material, lake, gate, ...houses, ...poles, ...trees, ...ondel, babe, romlah, jali);
  group.traverse(setNoFrame);

  const tick = (elapsed: number) => {
    babe.rotation.y = 0.7 + Math.sin(elapsed * 0.5) * 0.2;
    romlah.rotation.y = 0.9 + Math.sin(elapsed * 0.8 + 1) * 0.25;
    romlah.position.y = -0.06 + Math.abs(Math.sin(elapsed * 2)) * 0.02;
    jali.rotation.y = -0.7 + Math.sin(elapsed * 1.1) * 0.35;
    const setRotationZ = ({ rotation }: THREE.Group, index: number) =>
      (rotation.z = Math.sin(elapsed * 1.4 + index * 1.7) * 0.05);
    ondel.forEach(setRotationZ);
    const setRotationY = ({ rotation }: THREE.Group, index: number) => (rotation.y = elapsed * 0.4 + index);
    poles.forEach(setRotationY);
  };
  return { group, tick, romlah, jali, babe };
}
