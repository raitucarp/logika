import * as THREE from "three";
import { flatMap, forEach } from "lodash-es";
import { addAll } from "@/lib/three-add";

export interface PendapaLantern {
  readonly bulbMaterial: THREE.MeshStandardMaterial;
  readonly light: THREE.PointLight;
}

/** Table top height: tiles stand on it. */
export const TABLE_TOP = -0.29;

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** Stone base, teak floor, four soko guru pillars and a two-tier joglo roof. */
function addPavilion(root: THREE.Group) {
  const stone = new THREE.MeshStandardMaterial({ color: 0x8c7b6b, roughness: 0.92 });
  const teak = new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.62 });
  const darkTeak = new THREE.MeshStandardMaterial({ color: 0x5c361b, roughness: 0.58 });
  const tile = new THREE.MeshStandardMaterial({ color: 0xa4532f, roughness: 0.75, flatShading: true });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.25, metalness: 0.8 });

  root.add(
    mesh(new THREE.BoxGeometry(7, 0.3, 4.2), stone, 0, -0.95, 0),
    mesh(new THREE.BoxGeometry(6.6, 0.06, 3.8), teak, 0, -0.77, 0)
  );
  const pillarGeometry = new THREE.CylinderGeometry(0.08, 0.1, 2.9, 14);
  const baseGeometry = new THREE.BoxGeometry(0.3, 0.16, 0.3);
  const createPillarRow = (side: number) => {
    const createPillarWithBase = (otherSide: number) => [
      mesh(pillarGeometry, darkTeak, side * 3.0, 0.68, otherSide * 1.6),
      mesh(baseGeometry, stone, side * 3.0, -0.66, otherSide * 1.6),
    ];
    return flatMap([-1, 1], createPillarWithBase);
  };
  addAll(root, ...flatMap([-1, 1], createPillarRow));

  const lower = mesh(new THREE.ConeGeometry(4.6, 0.8, 4), tile, 0, 2.5, 0);
  lower.rotation.y = Math.PI / 4;
  lower.scale.set(1, 1, 0.62);
  const upper = mesh(new THREE.ConeGeometry(1.9, 1.0, 4), tile, 0, 3.2, 0);
  upper.rotation.y = Math.PI / 4;
  upper.scale.set(1, 1, 0.62);
  const crest = mesh(new THREE.SphereGeometry(0.1, 14, 12), gold, 0, 3.72, 0);
  root.add(lower, upper, crest);

  const legGeometry = new THREE.BoxGeometry(0.1, 0.42, 0.1);
  root.add(mesh(new THREE.BoxGeometry(5.8, 0.1, 0.9), darkTeak, 0, TABLE_TOP - 0.05, 0));
  const addTableLegs = (x: number) => {
    const addRoot = (z: number) => root.add(mesh(legGeometry, darkTeak, x, -0.55, z));
    return forEach([-0.33, 0.33], addRoot);
  };
  forEach([-2.7, 2.7], addTableLegs);
}

/** A lantern hanging from the roof: it lights up only when the row is a sentence. */
function addLantern(root: THREE.Group): PendapaLantern {
  const cord = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 2.15, -0.9), new THREE.Vector3(0, 1.45, -0.9)]),
    new THREE.LineBasicMaterial({ color: 0x3b2a1a })
  );
  const bulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xffe2a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.2,
    roughness: 0.4,
  });
  const bulb = mesh(new THREE.SphereGeometry(0.2, 24, 18), bulbMaterial, 0, 1.3, -0.9);
  const capGeometry = new THREE.CylinderGeometry(0.1, 0.14, 0.08, 12);
  const capMaterial = new THREE.MeshStandardMaterial({ color: 0x5c361b, roughness: 0.5 });
  const light = new THREE.PointLight(0xffc36b, 0.2, 7);
  light.position.set(0, 1.2, -0.6);
  root.add(
    cord,
    bulb,
    mesh(capGeometry, capMaterial, 0, 1.52, -0.9),
    mesh(capGeometry, capMaterial, 0, 1.08, -0.9),
    light
  );
  return { bulbMaterial, light };
}

/** Builds the pendapa (open village hall) around the sentence table. */
export function buildPendapa(scene: THREE.Scene, root: THREE.Group): PendapaLantern {
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1b2433, 0.85));
  const key = new THREE.DirectionalLight(0xffebd0, 1.4);
  key.position.set(4, 7, 6);
  const rim = new THREE.DirectionalLight(0x7fd8e8, 0.55);
  rim.position.set(-5, 3, -4);
  scene.add(key, rim);
  addPavilion(root);
  return addLantern(root);
}
