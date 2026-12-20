import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, shadowed } from "../engine";

const THATCH = "#b39257";

export const WOOD = "#6b4a2e";

const createMesh = ([x, z]: number[]) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6), makeRisoMaterial({ color: WOOD }));
  mesh.position.set(x, 0.75, z);
  return mesh;
};

export function berugaq() {
  const group = new THREE.Group();
  const floor = makeBlock(1.8, 0.12, 1.4, { color: WOOD, halftone: 0.35 }, 0.04);
  floor.position.y = 0.45;
  const posts = map(
    [
      [-0.8, -0.6],
      [0.8, -0.6],
      [-0.8, 0.6],
      [0.8, 0.6],
    ],
    createMesh
  );
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.55, 0.9, 4),
    makeRisoMaterial({ color: THATCH, halftone: 0.55 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.85;
  group.add(floor, ...posts, roof);
  return shadowed(group);
}

const createLeg = ([x, z]: number[]) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 6), makeRisoMaterial({ color: WOOD }));
  mesh.position.set(x, 0.45, z);
  return mesh;
};

export function lumbung() {
  const group = new THREE.Group();
  const legs = map(
    [
      [-0.35, -0.35],
      [0.35, -0.35],
      [-0.35, 0.35],
      [0.35, 0.35],
    ],
    createLeg
  );
  const deck = makeBlock(1, 0.08, 1, { color: WOOD, halftone: 0.3 }, 0.03);
  deck.position.y = 0.9;
  const roof = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    makeRisoMaterial({ color: THATCH, halftone: 0.55 })
  );
  roof.scale.y = 2.1;
  roof.position.y = 0.95;
  group.add(...legs, deck, roof);
  return shadowed(group);
}
