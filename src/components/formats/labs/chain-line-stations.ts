import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ChainLineProp } from "@/data/schema/chains-lab";
import { addAll } from "@/lib/three-add";

const standard = (color: number, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

/** Materials of the sago line, made fresh for every stage (the stage disposes them on unmount). */
export const createLineMaterials = () => ({
  bark: standard(0x5b3a22, 0.9),
  pith: standard(0xe9dcc0, 0.8),
  wood: standard(0x8a5a32, 0.65),
  frond: standard(0x7d8a3a, 0.6, { side: THREE.DoubleSide }),
  fibre: standard(0xc8a866, 0.95, { side: THREE.DoubleSide }),
  clay: standard(0x9c4f2e, 0.8),
  stone: standard(0x5d5a55, 0.9),
  water: new THREE.MeshPhysicalMaterial({
    color: 0x5aa0a8,
    roughness: 0.1,
    transparent: true,
    opacity: 0.75,
    clearcoat: 0.8,
  }),
  fire: standard(0xffa040, 0.4, { emissive: 0xff6a10, emissiveIntensity: 1.6 }),
});

export type LineMaterials = ReturnType<typeof createLineMaterials>;

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** Tokok: half a sago trunk lying open, its white pith facing up, and a pangkur raised above it (the tool). */
function tokok(materials: LineMaterials) {
  const group = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.0, 20, 1, false, 0, Math.PI), materials.bark, 0, 0.22, 0);
  trunk.rotation.z = -Math.PI / 2;
  const face = mesh(new THREE.PlaneGeometry(1.0, 0.42), materials.pith, 0, 0.221, 0);
  face.rotation.x = -Math.PI / 2;
  const tool = new THREE.Group();
  const handle = mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.7, 10), materials.wood, 0, 0.35, 0);
  const head = mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.2, 12), materials.wood, 0, 0.02, 0.06);
  head.rotation.x = Math.PI / 2;
  tool.add(handle, head);
  tool.position.set(0.15, 0.3, 0);
  group.add(trunk, face, tool);
  return { group, tool };
}

/** Peras: a long trough of sago frond on crossed legs, a fibre sieve at its foot and a basin where the starch settles. */
function peras(materials: LineMaterials) {
  const group = new THREE.Group();
  const trough = mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 1.0, 18, 1, true, 0, Math.PI),
    materials.frond,
    0,
    0.52,
    0
  );
  trough.rotation.z = -Math.PI / 2 - 0.25;
  const flow = mesh(new THREE.BoxGeometry(0.9, 0.02, 0.18), materials.water, 0, 0.42, 0);
  flow.rotation.z = -0.25;
  const addLegPair = (x: number) => {
    const addCrossedLeg = (side: number) => {
      const leg = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 8), materials.wood, x, 0.3, 0);
      leg.rotation.x = side * 0.35;
      group.add(leg);
    };
    return forEach([-1, 1], addCrossedLeg);
  };
  forEach([-0.38, 0.38], addLegPair);
  const sieve = mesh(new THREE.CircleGeometry(0.13, 20), materials.fibre, 0.5, 0.26, 0);
  sieve.rotation.x = -Math.PI / 2;
  const basin = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.16, 20, 1, true), materials.wood, 0.52, 0.08, 0);
  const starch = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 20), materials.pith, 0.52, 0.06, 0);
  const tool = new THREE.Group();
  tool.add(mesh(new THREE.SphereGeometry(0.06, 14, 10), materials.fibre, 0, 0, 0));
  tool.position.set(-0.2, 0.62, 0);
  group.add(trough, flow, sieve, basin, starch, tool);
  return { group, tool };
}

/** Masak: three hearth stones round a small fire, a clay pot on top and a wooden stirring stick (the tool). */
function masak(materials: LineMaterials) {
  const group = new THREE.Group();
  const createHearthStone = (stoneIndex: number) =>
    mesh(
      new THREE.DodecahedronGeometry(0.08),
      materials.stone,
      Math.cos((stoneIndex * 2 * Math.PI) / 3) * 0.2,
      0.06,
      Math.sin((stoneIndex * 2 * Math.PI) / 3) * 0.2
    );
  addAll(group, ...map([0, 1, 2], createHearthStone));
  group.add(mesh(new THREE.ConeGeometry(0.09, 0.2, 10), materials.fire, 0, 0.1, 0));
  const pot = mesh(new THREE.SphereGeometry(0.24, 22, 16), materials.clay, 0, 0.36, 0);
  pot.scale.y = 0.8;
  const rim = mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), materials.clay, 0, 0.53, 0);
  rim.rotation.x = Math.PI / 2;
  const tool = new THREE.Group();
  const stick = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.6, 8), materials.wood, 0.06, 0.25, 0);
  stick.rotation.z = -0.3;
  tool.add(stick);
  tool.position.set(0, 0.45, 0);
  const light = new THREE.PointLight(0xff8a3a, 1.2, 1.6, 1.6);
  light.position.set(0, 0.2, 0.1);
  group.add(pot, rim, tool, light);
  return { group, tool };
}

/** Builds the model of one station kind; `tool` is the part that moves while the station works. */
export const buildStation = (prop: ChainLineProp, materials: LineMaterials) => {
  const whenTokok = () => tokok(materials);
  const whenPeras = () => peras(materials);
  const whenMasak = () => masak(materials);
  return match(prop).with("tokok", whenTokok).with("peras", whenPeras).with("masak", whenMasak).exhaustive();
};
