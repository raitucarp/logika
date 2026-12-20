import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeEngkong, makeMei } from "./people";
import { addAll } from "@/lib/three-add";

/**
 * The herb shop around the pieces (site frame, never framed by the camera):
 * a floor of patterned tegel tiles, the cream back wall with a teak
 * wainscot, two round red lanterns, a side shelf of glass jars, a stone
 * mortar, Engkong Liong by the tray and Mei by the rack, and through the
 * open front the narrow lane of Gang Pinggir with a shade tree.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

const TILE = "#d9c7a6";
const GROUT = "#a48c66";
const WALL = "#efe2c4";
const TEAK = "#5e3720";
const LANE = "#9a958a";
const GLASS = "#b9d4cf";

function lantern(palette: GamePalette) {
  const { soga, gold } = palette;
  const group = new THREE.Group();
  const body = shadowed(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 16, 12),
      makeRisoMaterial({ color: soga, halftone: 0.35, emissive: "#5a1208", emissiveIntensity: 0.4 })
    )
  );
  body.scale.y = 0.85;
  const capGeometry = new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12);
  const capMaterial = makeRisoMaterial({ color: gold, halftone: 0.2 });
  const createCap = (y: number) => {
    const mesh = new THREE.Mesh(capGeometry, capMaterial);
    mesh.position.y = y;
    return mesh;
  };
  const caps = map([0.24, -0.24], createCap);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 4), capMaterial);
  cord.position.y = 0.5;
  group.add(body, cord, ...caps);
  return group;
}

function jarShelf(width: number, palette: GamePalette) {
  const group = new THREE.Group();
  const createShelf = (y: number) => {
    const block = makeBlock(width, 0.06, 0.4, { color: TEAK, halftone: 0.3 }, 0.02);
    block.position.y = y;
    return block;
  };
  const shelfs = map([0.5, 1.1], createShelf);
  const jarGeometry = new THREE.CylinderGeometry(0.11, 0.12, 0.32, 12);
  const jarMaterial = makeRisoMaterial({ color: GLASS, halftone: 0.2, transparent: true, opacity: 0.85 });
  const lidMaterial = makeRisoMaterial({ color: palette.soga, halftone: 0.3 });
  const createJar = (index: number) => {
    const jar = new THREE.Group();
    const glass = new THREE.Mesh(jarGeometry, jarMaterial);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10), lidMaterial);
    lid.position.y = 0.18;
    jar.add(glass, lid);
    jar.position.set(-width / 2 + 0.3 + (index % 3) * ((width - 0.6) / 2), (index < 3 ? 0.5 : 1.1) + 0.19, 0);
    return jar;
  };
  const jars = map([0, 1, 2, 3, 4, 5], createJar);
  addAll(group, ...shelfs, ...jars);
  return shadowed(group);
}

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(bounds: Bounds, palette: GamePalette) {
  const { inkSoft, sage } = palette;
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = bounds;
  const centerX = (x0 + x1) / 2;
  const width = x1 - x0;
  const floor = makeBlock(width, 0.14, z1 - z0, { color: TILE, halftone: 0.3, hasGrid: true, gridColor: GROUT }, 0.05);
  floor.position.set(centerX, -0.14, (z0 + z1) / 2);
  const wall = makeBlock(width, 2.6, 0.16, { color: WALL, halftone: 0.35 }, 0.04);
  wall.position.set(centerX, -0.1, z0 - 0.08);
  const wainscot = makeBlock(width, 0.5, 0.2, { color: TEAK, halftone: 0.35 }, 0.03);
  wainscot.position.set(centerX, -0.1, z0 - 0.02);
  const createLantern = (x: number) => {
    const group = lantern(palette);
    group.position.set(x, 1.9, z0 + 0.35);
    return group;
  };
  const lanterns = map([x0 + 1, x1 - 1], createLantern);
  const shelf = jarShelf(1.6, palette);
  shelf.position.set(x0 - 0.9, 0, z0 + 0.9);
  shelf.rotation.y = Math.PI / 2;
  const mortar = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.16, 0.22, 14),
      makeRisoMaterial({ color: inkSoft, halftone: 0.4 })
    )
  );
  mortar.position.set(x0 + 0.5, 0.11, z1 - 0.5);
  const lane = makeBlock(width + 6, 0.1, 3, { color: LANE, halftone: 0.5, hasGrid: true, gridColor: "#7d776c" }, 0.04);
  lane.position.set(centerX, -0.3, z1 + 1.5);
  const tree = makeTree(sage, TEAK, 1.9);
  tree.position.set(x1 + 0.6, -0.25, z1 + 1.6);
  const engkong = makeEngkong(palette);
  engkong.position.set(x0 + 0.45, 0, (z0 + z1) / 2);
  const mei = makeMei(palette);
  mei.position.set(x0 + 0.5, 0, z0 + 0.7);
  group.add(floor, wall, wainscot, shelf, mortar, lane, tree, engkong, mei, ...lanterns);
  group.traverse(setNoFrame);

  const tick = (elapsed: number) => {
    const setRotationZ = ({ rotation }: THREE.Group, index: number) =>
      (rotation.z = Math.sin(elapsed * 0.8 + index * 1.7) * 0.05);
    lanterns.forEach(setRotationZ);
    engkong.rotation.y = 0.9 + Math.sin(elapsed * 0.5) * 0.25;
    mei.rotation.y = 0.5 + Math.sin(elapsed * 0.7 + 1) * 0.3;
  };
  return { group, tick };
}
