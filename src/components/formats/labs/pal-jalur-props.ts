import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { mesh } from "./pai-cabinet-props";
import { clanHue3D, clanShape, type PalShape } from "./pal-clans";
import { addAll } from "@/lib/three-add";

/** Distance between two seats, the hull's width and depth, and the water line (scene units). */
export const GAP = 0.32;
export const BEAM = 0.36;
export const HULL_D = 0.16;
export const WATER_Y = -0.08;
export const CLANS = 6;

export const std = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });

/** x of seat s (seat 1 at the bow, on the left), for a canoe of `seats` seats centred on 0. */
export const seatX = (seats: number, s: number) => (s - (seats + 1) / 2) * GAP;

/** The Kuantan in the afternoon: warm light, olive-brown water, and the far bank with the spectators' tents. */
export function addRiver(scene: THREE.Scene, root: THREE.Group) {
  scene.fog = new THREE.Fog(0xcfd8c4, 9, 16);
  scene.add(new THREE.HemisphereLight(0xf6ecd6, 0x3d4a2c, 1.05));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.5);
  sun.position.set(-3, 6, 5);
  scene.add(sun);
  const water = mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshStandardMaterial({ color: 0x6e6a3c, roughness: 0.22, metalness: 0.15 }), 0, WATER_Y, 0);
  const bank = mesh(new THREE.BoxGeometry(40, 0.5, 2.4), std(0x5f7a3a, 0.95), 0, WATER_Y, -3.6);
  water.rotation.x = -Math.PI / 2;
  root.add(water, bank);
  const awnings = [0xc0392b, 0xe6be5c, 0x1f8f8a, 0x3b3f8f];
  forEach(range(-6, 7), (i) => {
    const tent = new THREE.Group();
    tent.add(mesh(new THREE.ConeGeometry(0.42, 0.32, 4), std(awnings[(i + 6) % awnings.length], 0.6), 0, 0.62, 0));
    forEach([-1, 1], (s) => tent.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 6), std(0x4a3526), s * 0.25, 0.23, 0)));
    tent.position.set(i * 1.25, WATER_Y + 0.25, -3.3 + (i % 2) * 0.3);
    tent.rotation.y = Math.PI / 4;
    root.add(tent);
  });
}

/** A hat in a clan's own shape and colour, so the clans differ by shape as well as by hue. */
function hatOf(shape: PalShape, mat: THREE.Material) {
  const geo = match(shape)
    .with("circle", () => new THREE.SphereGeometry(0.04, 14, 10))
    .with("triangle", () => new THREE.ConeGeometry(0.05, 0.09, 16))
    .with("square", () => new THREE.BoxGeometry(0.075, 0.06, 0.075))
    .with("diamond", () => new THREE.OctahedronGeometry(0.05, 0))
    .with("ring", () => new THREE.TorusGeometry(0.045, 0.014, 8, 20))
    .with("bar", () => new THREE.BoxGeometry(0.12, 0.025, 0.05))
    .exhaustive();
  const hat = mesh(geo, mat, 0, 0.5, 0);
  if (shape === "ring") hat.rotation.x = Math.PI / 2;
  return hat;
}

/** Shirts and hats of every clan (shared by all rowers). */
export const clanMats = () => map(range(CLANS), (n) => std(clanHue3D(n), 0.55));

export interface RowerMeshes {
  readonly group: THREE.Group;
  readonly legs: THREE.Group[];
  readonly body: THREE.Mesh;
  readonly hats: THREE.Mesh[];
  readonly paddle: THREE.Group;
}

/** A rower on a thwart, facing the bow: body, head, one hat per clan shape (only one shows), legs and a paddle. */
export function makeRower(mats: THREE.MeshStandardMaterial[], side: number): RowerMeshes {
  const g = new THREE.Group();
  const dark = std(0x2b2b33);
  const legs = map([-1, 1], (s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.035, 0.17, 0);
    pivot.add(mesh(new THREE.BoxGeometry(0.04, 0.17, 0.045), dark, 0, -0.085, 0));
    g.add(pivot);
    return pivot;
  });
  const body = mesh(new THREE.BoxGeometry(0.13, 0.17, 0.08), mats[0], 0, 0.26, 0);
  g.add(body, mesh(new THREE.SphereGeometry(0.055, 14, 10), std(0xb5835a), 0, 0.4, 0));
  g.add(mesh(new THREE.SphereGeometry(0.058, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(0x1d1a18), 0, 0.41, -0.005));
  const hats = map(range(CLANS), (n) => hatOf(clanShape(n), mats[n]));
  addAll(g, ...hats);
  const paddle = new THREE.Group();
  paddle.position.set(side * 0.1, 0.3, 0);
  paddle.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), std(0x8a5a33), 0, -0.12, 0));
  paddle.add(mesh(new THREE.BoxGeometry(0.012, 0.12, 0.06), std(0x6b4226), 0, -0.34, 0));
  paddle.rotation.z = side * 0.35;
  g.add(paddle);
  g.rotation.y = -Math.PI / 2;
  return { group: g, legs, body, hats, paddle };
}

/** The hull of the jalur seen from above: a long lens, pointed at both ends, hollowed from one log. */
export function makeHull(length: number) {
  const outline = (w: number) => {
    const pts = map(range(0, 41), (i) => {
      const x = -length / 2 + (i / 40) * length;
      return new THREE.Vector2(x, (w / 2) * Math.sqrt(Math.max(0, 1 - ((2 * x) / length) ** 4)));
    });
    return new THREE.Shape([...pts, ...map([...pts].reverse(), ({ x, y }) => new THREE.Vector2(x, -y))]);
  };
  const slab = (w: number, depth: number, mat: THREE.Material, y: number) => {
    const geo = new THREE.ExtrudeGeometry(outline(w), { depth, bevelEnabled: false });
    geo.rotateX(Math.PI / 2);
    return mesh(geo, mat, 0, y, 0);
  };
  const g = new THREE.Group();
  g.add(slab(BEAM, HULL_D, std(0x5a3520, 0.6), 0));
  g.add(slab(BEAM + 0.03, 0.03, std(0xc0392b, 0.5), 0.012));
  g.add(slab(BEAM - 0.08, 0.01, std(0x8a5a33, 0.8), 0.013));
  const bow = mesh(new THREE.ConeGeometry(0.05, 0.36, 10), std(0xe6be5c, 0.4), -length / 2 - 0.02, 0.15, 0);
  bow.rotation.z = Math.PI / 3;
  g.add(bow, mesh(new THREE.SphereGeometry(0.045, 12, 8), std(0xc0392b, 0.5), -length / 2 - 0.16, 0.25, 0));
  return g;
}
