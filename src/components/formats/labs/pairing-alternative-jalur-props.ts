import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { mesh } from "./pairing-cabinet-props";
import { clanHue3D, clanShape, type PairingAlternativeShape } from "./pairing-alternative-clans";
import { addAll } from "@/lib/three-add";

/** Distance between two seats, the hull's width and depth, and the water line (scene units). */
export const GAP = 0.32;
export const BEAM = 0.36;
export const HULL_DEPTH = 0.16;
export const WATER_Y = -0.08;
export const CLANS = 6;

export const standard = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });

/** x of seat s (seat 1 at the bow, on the left), for a canoe of `seats` seats centred on 0. */
export const seatX = (seats: number, seat: number) => (seat - (seats + 1) / 2) * GAP;

/** The Kuantan in the afternoon: warm light, olive-brown water, and the far bank with the spectators' tents. */
export function addRiver(scene: THREE.Scene, root: THREE.Group) {
  scene.fog = new THREE.Fog(0xcfd8c4, 9, 16);
  scene.add(new THREE.HemisphereLight(0xf6ecd6, 0x3d4a2c, 1.05));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.5);
  sun.position.set(-3, 6, 5);
  scene.add(sun);
  const water = mesh(
    new THREE.PlaneGeometry(40, 12),
    new THREE.MeshStandardMaterial({ color: 0x6e6a3c, roughness: 0.22, metalness: 0.15 }),
    0,
    WATER_Y,
    0
  );
  const bank = mesh(new THREE.BoxGeometry(40, 0.5, 2.4), standard(0x5f7a3a, 0.95), 0, WATER_Y, -3.6);
  water.rotation.x = -Math.PI / 2;
  root.add(water, bank);
  const awnings = [0xc0392b, 0xe6be5c, 0x1f8f8a, 0x3b3f8f];
  const addSpectatorTent = (index: number) => {
    const tent = new THREE.Group();
    tent.add(
      mesh(new THREE.ConeGeometry(0.42, 0.32, 4), standard(awnings[(index + 6) % awnings.length], 0.6), 0, 0.62, 0)
    );
    const addTent = (side: number) =>
      tent.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 6), standard(0x4a3526), side * 0.25, 0.23, 0));
    forEach([-1, 1], addTent);
    tent.position.set(index * 1.25, WATER_Y + 0.25, -3.3 + (index % 2) * 0.3);
    tent.rotation.y = Math.PI / 4;
    root.add(tent);
  };
  forEach(range(-6, 7), addSpectatorTent);
}

const whenCircle = () => new THREE.SphereGeometry(0.04, 14, 10);
const whenTriangle = () => new THREE.ConeGeometry(0.05, 0.09, 16);
const whenSquare = () => new THREE.BoxGeometry(0.075, 0.06, 0.075);
const whenDiamond = () => new THREE.OctahedronGeometry(0.05, 0);
const whenRing = () => new THREE.TorusGeometry(0.045, 0.014, 8, 20);
const whenBar = () => new THREE.BoxGeometry(0.12, 0.025, 0.05);

/** A hat in a clan's own shape and colour, so the clans differ by shape as well as by hue. */
function hatOf(shape: PairingAlternativeShape, material: THREE.Material) {
  const geometry = match(shape)
    .with("circle", whenCircle)
    .with("triangle", whenTriangle)
    .with("square", whenSquare)
    .with("diamond", whenDiamond)
    .with("ring", whenRing)
    .with("bar", whenBar)
    .exhaustive();
  const hat = mesh(geometry, material, 0, 0.5, 0);
  if (shape === "ring") hat.rotation.x = Math.PI / 2;
  return hat;
}

const createClanMaterial = (clanIndex: number) => standard(clanHue3D(clanIndex), 0.55);

/** Shirts and hats of every clan (shared by all rowers). */
export const clanMaterials = () => map(range(CLANS), createClanMaterial);

export interface RowerMeshes {
  readonly group: THREE.Group;
  readonly legs: THREE.Group[];
  readonly body: THREE.Mesh;
  readonly hats: THREE.Mesh[];
  readonly paddle: THREE.Group;
}

/** A rower on a thwart, facing the bow: body, head, one hat per clan shape (only one shows), legs and a paddle. */
export function makeRower(materials: THREE.MeshStandardMaterial[], side: number): RowerMeshes {
  const group = new THREE.Group();
  const dark = standard(0x2b2b33);
  const createLeg = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.035, 0.17, 0);
    pivot.add(mesh(new THREE.BoxGeometry(0.04, 0.17, 0.045), dark, 0, -0.085, 0));
    group.add(pivot);
    return pivot;
  };
  const legs = map([-1, 1], createLeg);
  const body = mesh(new THREE.BoxGeometry(0.13, 0.17, 0.08), materials[0], 0, 0.26, 0);
  group.add(body, mesh(new THREE.SphereGeometry(0.055, 14, 10), standard(0xb5835a), 0, 0.4, 0));
  group.add(
    mesh(new THREE.SphereGeometry(0.058, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), standard(0x1d1a18), 0, 0.41, -0.005)
  );
  const createHat = (clanIndex: number) => hatOf(clanShape(clanIndex), materials[clanIndex]);
  const hats = map(range(CLANS), createHat);
  addAll(group, ...hats);
  const paddle = new THREE.Group();
  paddle.position.set(side * 0.1, 0.3, 0);
  paddle.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), standard(0x8a5a33), 0, -0.12, 0));
  paddle.add(mesh(new THREE.BoxGeometry(0.012, 0.12, 0.06), standard(0x6b4226), 0, -0.34, 0));
  paddle.rotation.z = side * 0.35;
  group.add(paddle);
  group.rotation.y = -Math.PI / 2;
  return { group, legs, body, hats, paddle };
}

const mirrorPoint = ({ x, y }: THREE.Vector2) => new THREE.Vector2(x, -y);

/** The hull of the jalur seen from above: a long lens, pointed at both ends, hollowed from one log. */
export function makeHull(length: number) {
  const outline = (width: number) => {
    const createPoint = (index: number) => {
      const x = -length / 2 + (index / 40) * length;
      return new THREE.Vector2(x, (width / 2) * Math.sqrt(Math.max(0, 1 - ((2 * x) / length) ** 4)));
    };
    const points = map(range(0, 41), createPoint);
    return new THREE.Shape([...points, ...map([...points].reverse(), mirrorPoint)]);
  };
  const slab = (width: number, depth: number, material: THREE.Material, y: number) => {
    const geometry = new THREE.ExtrudeGeometry(outline(width), { depth, bevelEnabled: false });
    geometry.rotateX(Math.PI / 2);
    return mesh(geometry, material, 0, y, 0);
  };
  const group = new THREE.Group();
  group.add(slab(BEAM, HULL_DEPTH, standard(0x5a3520, 0.6), 0));
  group.add(slab(BEAM + 0.03, 0.03, standard(0xc0392b, 0.5), 0.012));
  group.add(slab(BEAM - 0.08, 0.01, standard(0x8a5a33, 0.8), 0.013));
  const bow = mesh(new THREE.ConeGeometry(0.05, 0.36, 10), standard(0xe6be5c, 0.4), -length / 2 - 0.02, 0.15, 0);
  bow.rotation.z = Math.PI / 3;
  group.add(bow, mesh(new THREE.SphereGeometry(0.045, 12, 8), standard(0xc0392b, 0.5), -length / 2 - 0.16, 0.25, 0));
  return group;
}
