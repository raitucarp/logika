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
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

const TILE = "#d9c7a6";
const GROUT = "#a48c66";
const WALL = "#efe2c4";
const TEAK = "#5e3720";
const LANE = "#9a958a";
const GLASS = "#b9d4cf";

function lantern(palette: GamePalette) {
  const group = new THREE.Group();
  const body = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), makeRisoMaterial({ color: palette.soga, halftone: 0.35, emissive: "#5a1208", emissiveIntensity: 0.4 })));
  body.scale.y = 0.85;
  const capGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12);
  const capMat = makeRisoMaterial({ color: palette.gold, halftone: 0.2 });
  const caps = map([0.24, -0.24], (y) => {
    const c = new THREE.Mesh(capGeo, capMat);
    c.position.y = y;
    return c;
  });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 4), capMat);
  cord.position.y = 0.5;
  group.add(body, cord, ...caps);
  return group;
}

function jarShelf(width: number, palette: GamePalette) {
  const group = new THREE.Group();
  const shelfs = map([0.5, 1.1], (y) => {
    const s = makeBlock(width, 0.06, 0.4, { color: TEAK, halftone: 0.3 }, 0.02);
    s.position.y = y;
    return s;
  });
  const jarGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.32, 12);
  const jarMat = makeRisoMaterial({ color: GLASS, halftone: 0.2, transparent: true, opacity: 0.85 });
  const lidMat = makeRisoMaterial({ color: palette.soga, halftone: 0.3 });
  const jars = map([0, 1, 2, 3, 4, 5], (i) => {
    const jar = new THREE.Group();
    const glass = new THREE.Mesh(jarGeo, jarMat);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10), lidMat);
    lid.position.y = 0.18;
    jar.add(glass, lid);
    jar.position.set(-width / 2 + 0.3 + (i % 3) * ((width - 0.6) / 2), (i < 3 ? 0.5 : 1.1) + 0.19, 0);
    return jar;
  });
  addAll(group, ...shelfs, ...jars);
  return shadowed(group);
}

export function buildScenery(b: Bounds, palette: GamePalette) {
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = b;
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  const floor = makeBlock(w, 0.14, z1 - z0, { color: TILE, halftone: 0.3, hasGrid: true, gridColor: GROUT }, 0.05);
  floor.position.set(cx, -0.14, (z0 + z1) / 2);
  const wall = makeBlock(w, 2.6, 0.16, { color: WALL, halftone: 0.35 }, 0.04);
  wall.position.set(cx, -0.1, z0 - 0.08);
  const wainscot = makeBlock(w, 0.5, 0.2, { color: TEAK, halftone: 0.35 }, 0.03);
  wainscot.position.set(cx, -0.1, z0 - 0.02);
  const lanterns = map([x0 + 1, x1 - 1], (x) => {
    const l = lantern(palette);
    l.position.set(x, 1.9, z0 + 0.35);
    return l;
  });
  const shelf = jarShelf(1.6, palette);
  shelf.position.set(x0 - 0.9, 0, z0 + 0.9);
  shelf.rotation.y = Math.PI / 2;
  const mortar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.22, 14), makeRisoMaterial({ color: palette.inkSoft, halftone: 0.4 })));
  mortar.position.set(x0 + 0.5, 0.11, z1 - 0.5);
  const lane = makeBlock(w + 6, 0.1, 3, { color: LANE, halftone: 0.5, hasGrid: true, gridColor: "#7d776c" }, 0.04);
  lane.position.set(cx, -0.3, z1 + 1.5);
  const tree = makeTree(palette.sage, TEAK, 1.9);
  tree.position.set(x1 + 0.6, -0.25, z1 + 1.6);
  const engkong = makeEngkong(palette);
  engkong.position.set(x0 + 0.45, 0, (z0 + z1) / 2);
  const mei = makeMei(palette);
  mei.position.set(x0 + 0.5, 0, z0 + 0.7);
  group.add(floor, wall, wainscot, shelf, mortar, lane, tree, engkong, mei, ...lanterns);
  group.traverse((o) => (o.userData.noFrame = true));

  const tick = (elapsed: number) => {
    lanterns.forEach((l, i) => (l.rotation.z = Math.sin(elapsed * 0.8 + i * 1.7) * 0.05));
    engkong.rotation.y = 0.9 + Math.sin(elapsed * 0.5) * 0.25;
    mei.rotation.y = 0.5 + Math.sin(elapsed * 0.7 + 1) * 0.3;
  };
  return { group, tick };
}
