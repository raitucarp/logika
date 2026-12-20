import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { ROW_Z } from "./schroeder-bernstein-strait-layout";
import { mesh } from "./schroeder-bernstein-strait-props";

type Side = "ternate" | "tidore";

/** An island's shore: a sandy beach along the harbour row, green land behind it, a few palms. */
export function shore(side: Side, left: number, right: number, depth: number) {
  const sideSign = side === "ternate" ? -1 : 1;
  const shoreWidth = right - left + 5;
  const centerX = (left + right) / 2;
  const sand = new THREE.MeshStandardMaterial({ color: 0xe6d3a3, roughness: 0.95 });
  const land = new THREE.MeshStandardMaterial({ color: 0x8fb070, roughness: 0.95 });
  const group = new THREE.Group();
  group.add(mesh(new THREE.BoxGeometry(shoreWidth, 0.1, 0.7), sand, centerX, 0.0, sideSign * (ROW_Z + 0.15)));
  group.add(
    mesh(new THREE.BoxGeometry(shoreWidth, 0.14, depth), land, centerX, 0.02, sideSign * (ROW_Z + 0.5 + depth / 2))
  );
  const trunk = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.9 });
  const frond = new THREE.MeshStandardMaterial({ color: 0x3f7a3f, roughness: 0.8, flatShading: true });
  const plantPalm = (index: number) => {
    const x = index % 2 === 0 ? left - 1.1 - index * 0.25 : right + 1.1 + index * 0.2;
    const palm = new THREE.Group();
    palm.add(mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.6, 6), trunk, 0, 0.3, 0));
    palm.add(mesh(new THREE.ConeGeometry(0.22, 0.12, 6), frond, 0, 0.62, 0));
    palm.position.set(x, 0.07, sideSign * (ROW_Z + 0.35 + (index % 3) * 0.2));
    group.add(palm);
  };
  forEach(range(4), plantPalm);
  return group;
}
