import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { mesh } from "./red-bank-props";
import { addAll } from "@/lib/three-add";

/** Spacing of the houses along the lane, a house's size, where the lane runs and how high the roofs reach (scene units). */
export const GAP = 1.3;
export const HOUSE_W = 0.86;
export const WALL_H = 0.5;
export const ROOF_TOP = 0.98;
export const LANE_Z = 0.86;
export const LABEL_Z = 1.42;

/** Pastel walls of the houses, in lane order, and the colour of each house's ribbons. */
const WALLS = [0xf3e1a6, 0xd9ead3, 0xf6d7c3, 0xe3e0f2, 0xf2ecd8, 0xcfe3e8];
export const RIBBONS = [0xd9543a, 0x2f8f6a, 0x3b5fa8, 0xc08a2e, 0x8a3fa0, 0x1f8f8a];

export const houseX = (n: number, i: number) => (i - (n - 1) / 2) * GAP;

export interface HouseParts {
  readonly group: THREE.Group;
  readonly wall: THREE.MeshStandardMaterial;
  readonly lantern: THREE.MeshStandardMaterial;
  /** The umbul-umbul raised when the house is on the list nobody holds. */
  readonly flag: THREE.Group;
  readonly hit: THREE.Mesh;
}

/** A tall bamboo pole with a long hanging banner (umbul-umbul), as raised for a Betawi wedding. Origin at its foot. */
function makeUmbul() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.014, 0.018, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0xc9a35d, roughness: 0.6 }), 0, 0.6, 0));
  const cloth = new THREE.MeshStandardMaterial({ color: 0xf2b632, emissive: 0x7a4a08, emissiveIntensity: 0.25, side: THREE.DoubleSide });
  const banner = mesh(new THREE.PlaneGeometry(0.12, 0.62), cloth, 0.07, 0.82, 0);
  const stripe = mesh(new THREE.PlaneGeometry(0.12, 0.08), new THREE.MeshStandardMaterial({ color: 0xd9543a, side: THREE.DoubleSide }), 0.07, 1.05, 0.002);
  g.add(banner, stripe, mesh(new THREE.ConeGeometry(0.03, 0.1, 8), cloth, 0, 1.24, 0));
  g.scale.set(1, 0.001, 1);
  return g;
}

/**
 * A Betawi house (rumah kebaya): a stone plinth, pastel walls with a green door, a front porch with a low
 * railing (langkan), a terracotta gable roof with a fringe of white teeth (gigi balang) along its eave, a red
 * lantern under the eave and a rolled guest list pinned over the door. Its front faces +z; origin on the ground.
 */
export function makeHouse(i: number): HouseParts {
  const g = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ color: WALLS[i % WALLS.length], roughness: 0.85, emissive: 0x000000 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x2f6b4a, roughness: 0.6 });
  const roof = new THREE.MeshStandardMaterial({ color: 0xa8432f, roughness: 0.75, side: THREE.DoubleSide });
  const white = new THREE.MeshStandardMaterial({ color: 0xf8f4ea, roughness: 0.6 });
  g.add(mesh(new THREE.BoxGeometry(HOUSE_W + 0.08, 0.08, 0.92), new THREE.MeshStandardMaterial({ color: 0xb9a58a, roughness: 0.9 }), 0, 0.04, 0));
  g.add(mesh(new THREE.BoxGeometry(HOUSE_W - 0.06, WALL_H, 0.52), wall, 0, 0.08 + WALL_H / 2, -0.14));
  g.add(mesh(new THREE.BoxGeometry(0.2, 0.34, 0.02), wood, 0, 0.25, 0.125));
  addAll(g, ...map([-0.27, 0.27], (x) => mesh(new THREE.BoxGeometry(0.14, 0.14, 0.02), wood, x, 0.36, 0.125)));
  addAll(g, ...map([-1, 1], (s) => mesh(new THREE.BoxGeometry(0.035, WALL_H + 0.06, 0.035), wood, (s * HOUSE_W) / 2, 0.08 + WALL_H / 2, 0.4)));
  addAll(g, ...map([-1, 1], (s) => mesh(new THREE.BoxGeometry(HOUSE_W / 2 - 0.14, 0.03, 0.02), white, s * (HOUSE_W / 4 + 0.06), 0.2, 0.4)));
  const pitch = 0.62;
  const half = 0.62;
  forEach([-1, 1], (s) => {
    const slab = mesh(new THREE.BoxGeometry(HOUSE_W + 0.14, 0.03, half), roof, 0, ROOF_TOP - Math.sin(pitch) * (half / 2), -0.05 + s * Math.cos(pitch) * (half / 2));
    slab.rotation.x = s * pitch;
    g.add(slab);
  });
  const eaveY = ROOF_TOP - Math.sin(pitch) * half - 0.02;
  const eaveZ = -0.05 + Math.cos(pitch) * half;
  addAll(g, ...map(range(9), (k) => {
    const tooth = mesh(new THREE.ConeGeometry(0.025, 0.06, 4), white, -HOUSE_W / 2 + 0.02 + (k * (HOUSE_W - 0.04)) / 8, eaveY - 0.03, eaveZ);
    tooth.rotation.x = Math.PI;
    return tooth;
  }));
  const lantern = new THREE.MeshStandardMaterial({ color: 0x6b3a30, emissive: 0xff6a3a, emissiveIntensity: 0, roughness: 0.5 });
  g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 4), wood, 0.3, eaveY - 0.06, eaveZ - 0.06));
  g.add(mesh(new THREE.SphereGeometry(0.055, 14, 10), lantern, 0.3, eaveY - 0.14, eaveZ - 0.06));
  const scroll = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 12), white, 0, 0.47, 0.14);
  scroll.rotation.z = Math.PI / 2;
  g.add(scroll, mesh(new THREE.TorusGeometry(0.027, 0.006, 6, 12), new THREE.MeshStandardMaterial({ color: 0xd9543a }), 0, 0.47, 0.14));
  const flag = makeUmbul();
  flag.position.set(-HOUSE_W / 2 - 0.12, 0, 0.42);
  g.add(flag);
  const hit = mesh(new THREE.BoxGeometry(HOUSE_W + 0.1, ROOF_TOP + 0.05, 1.0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, ROOF_TOP / 2, 0);
  hit.userData.key = i;
  g.add(hit);
  return { group: g, wall, lantern, flag, hit };
}

/** A guest-list ribbon from the roof of one house to the roof of another, arching over the lane's roofs. */
export function makeRibbon(fromX: number, toX: number, color: number) {
  const dx = Math.abs(toX - fromX);
  const lean = toX > fromX ? 0.12 : -0.12;
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(fromX, ROOF_TOP + 0.02, -0.05),
    new THREE.Vector3((fromX + toX) / 2, ROOF_TOP + 0.35 + dx * 0.16, -0.05 + lean),
    new THREE.Vector3(toX, ROOF_TOP + 0.02, -0.05)
  );
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, transparent: true, opacity: 0, roughness: 0.4 });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.018, 6, false), mat);
  tube.visible = false;
  return { mesh: tube, mat, peak: ROOF_TOP + 0.35 + dx * 0.16 };
}
