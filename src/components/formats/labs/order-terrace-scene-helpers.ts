import * as THREE from "three";
import { forEach, range } from "lodash-es";

export const TIER_HEIGHT = 0.42;

export const DEPTH = 0.95;

export const WIDTH = 5.0;

export const front = (row: number, count: number) => (count * DEPTH) / 2 - row * DEPTH;

/** The stepped hillside: one andesite tier per height, each set further back, with a moss lip on its edge. */
export function makeTiers(count: number) {
  const group = new THREE.Group();
  const back = -(count * DEPTH) / 2 - 0.35;
  const moss = new THREE.MeshStandardMaterial({ color: 0x5f7d3a, roughness: 0.9 });
  const addHillTier = (index: number) => {
    const top = (index + 1) * TIER_HEIGHT;
    const depth = front(index, count) - back;
    const tier = new THREE.Mesh(
      new THREE.BoxGeometry(WIDTH - index * 0.35, top, depth),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x6f6a62).offsetHSL(0, 0, index * 0.03),
        roughness: 0.85,
      })
    );
    tier.position.set(0, top / 2, back + depth / 2);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(WIDTH - index * 0.35, 0.05, 0.12), moss);
    lip.position.set(0, top + 0.02, front(index, count) - 0.06);
    tier.receiveShadow = true;
    group.add(tier, lip);
  };
  forEach(range(count), addHillTier);
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.4, 0.18, 48),
    new THREE.MeshStandardMaterial({ color: 0x3e5a35, roughness: 0.95 })
  );
  ground.position.y = -0.09;
  group.add(ground);
  return group;
}
