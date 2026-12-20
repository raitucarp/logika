import * as THREE from "three";
import { forEach } from "lodash-es";
import { makeLabelSprite } from "./three-label";

/** Island and tower sizes (scene units); the lamp sits at the top of the tower. */
export const ISLAND_TOP = 0.18;
export const TOWER_HEIGHT = 2.1;
export const LAMP_Y = ISLAND_TOP + TOWER_HEIGHT + 0.16;

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** Night over the Belitung sea: a dim blue sky light, a pale moon, and the dark water. */
export function addNight(scene: THREE.Scene, root: THREE.Group) {
  scene.add(new THREE.HemisphereLight(0x8fb4d8, 0x0b1420, 0.7));
  const moon = new THREE.DirectionalLight(0xcfdcf0, 0.9);
  moon.position.set(-4, 6, 3);
  scene.add(moon);
  const sea = mesh(
    new THREE.CircleGeometry(5.2, 64),
    new THREE.MeshStandardMaterial({ color: 0x174a63, roughness: 0.35, metalness: 0.15 }),
    0,
    0,
    0
  );
  sea.rotation.x = -Math.PI / 2;
  root.add(sea);
}

/** Pulau Lengkuas: a sand cay crowded with rounded granite boulders. */
export function addIsland(root: THREE.Group) {
  const sand = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.95 });
  root.add(mesh(new THREE.CylinderGeometry(1.15, 1.3, ISLAND_TOP, 40), sand, 0, ISLAND_TOP / 2, 0));
  const granite = [0x9e9189, 0xb7a99d, 0x857a73];
  const stones: [number, number, number, number][] = [
    [-0.95, 0.42, 0.25, 0.42],
    [-0.7, 0.75, 0.3, 0.3],
    [0.9, -0.5, 0.36, 0.38],
    [1.05, 0.3, 0.26, 0.28],
    [0.55, 0.85, 0.22, 0.24],
    [-0.4, -0.9, 0.3, 0.32],
    [-1.25, -0.3, 0.2, 0.2],
    [1.35, 0.85, 0.18, 0.2],
  ];
  const addBoulder = ([x, z, radius, height]: [number, number, number, number], index: number) => {
    const material = new THREE.MeshStandardMaterial({ color: granite[index % 3], roughness: 0.85, flatShading: true });
    const stone = mesh(new THREE.DodecahedronGeometry(radius, 1), material, x, ISLAND_TOP + height * 0.35, z);
    stone.scale.set(1.15, height / radius, 1);
    stone.rotation.y = index * 0.9;
    root.add(stone);
  };
  forEach(stones, addBoulder);
}

/** The old cast-iron lighthouse: a tall white tower, a gallery, a glass lantern room and a dark dome. */
export function addTower(root: THREE.Group) {
  const white = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.5, metalness: 0.2 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x2f343c, roughness: 0.4, metalness: 0.7 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe3f2, roughness: 0.05, transparent: true, opacity: 0.25 });
  root.add(mesh(new THREE.CylinderGeometry(0.2, 0.32, TOWER_HEIGHT, 20), white, 0, ISLAND_TOP + TOWER_HEIGHT / 2, 0));
  const addRoot = (y: number) =>
    root.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), iron, 0, ISLAND_TOP + y, 0.29 - y * 0.05));
  forEach([0.55, 1.1, 1.65], addRoot);
  const rail = mesh(new THREE.TorusGeometry(0.33, 0.012, 6, 32), iron, 0, ISLAND_TOP + TOWER_HEIGHT + 0.1, 0);
  rail.rotation.x = Math.PI / 2;
  root.add(
    rail,
    mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 24), iron, 0, ISLAND_TOP + TOWER_HEIGHT, 0),
    mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.3, 20, 1, true), glass, 0, LAMP_Y, 0),
    mesh(new THREE.SphereGeometry(0.21, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), iron, 0, LAMP_Y + 0.15, 0)
  );
}

/** The rotating head inside the lantern room: the lamp and its open cone of light, aimed along +x. */
export function makeLampHead() {
  const head = new THREE.Group();
  head.position.set(0, LAMP_Y, 0);
  const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffc861, emissiveIntensity: 0.15 });
  const coneMaterial = new THREE.MeshBasicMaterial({
    color: 0xffe2a8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cone = mesh(new THREE.ConeGeometry(0.42, 2.2, 24, 1, true), coneMaterial, 1.1, 0, 0);
  cone.rotation.z = Math.PI / 2;
  const light = new THREE.PointLight(0xffd58a, 0, 7, 1.3);
  head.add(mesh(new THREE.SphereGeometry(0.09, 18, 12), lampMaterial, 0, 0, 0), cone, light);
  return { head, lampMaterial, coneMaterial, light };
}

/** A small perahu with a mast and a lantern of the signal's glass colour, a floating name tag, and an invisible pick target. */
export function makeBoat(id: string, hullColor: number, glass: string) {
  const group = new THREE.Group();
  const hull = new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.7 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.8 });
  group.add(mesh(new THREE.BoxGeometry(0.56, 0.1, 0.2), hull, 0, 0.05, 0));
  const addBoatBow = (side: number) => {
    const bow = mesh(new THREE.ConeGeometry(0.1, 0.18, 4), hull, side * 0.36, 0.06, 0);
    bow.rotation.z = (-side * Math.PI) / 2;
    group.add(bow);
  };
  forEach([-1, 1], addBoatBow);
  group.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.46, 8), wood, 0, 0.32, 0));
  const lanternMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(glass),
    emissive: new THREE.Color(glass),
    emissiveIntensity: 0.12,
  });
  const lantern = mesh(new THREE.SphereGeometry(0.05, 14, 10), lanternMaterial, 0, 0.58, 0);
  const tag = makeLabelSprite(id, "#1f5c6e");
  tag.scale.set(0.42, 0.21, 1);
  tag.position.set(0, 0.82, 0);
  const hit = mesh(
    new THREE.SphereGeometry(0.42, 10, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    0,
    0.3,
    0
  );
  hit.userData.key = id;
  group.add(lantern, tag, hit);
  return { group, lanternMaterial, lanternPos: new THREE.Vector3(0, 0.58, 0), hit };
}

/** A beam from the lamp to a boat's lantern: a thin cylinder, faded in once that pair is lit. */
export function makeBeam(from: THREE.Vector3, to: THREE.Vector3, color: string) {
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, from.distanceTo(to), 8), material);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return { mesh, material };
}

/** Hull colours of the boats, one per signal (cycled). */
export const HULLS = [0x8a3b2b, 0x2d5f8a, 0x3f7a4a, 0x8a6b2d, 0x5a3f7a];
