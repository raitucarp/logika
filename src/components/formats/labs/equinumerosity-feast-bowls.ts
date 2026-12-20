import * as THREE from "three";
import { map, range } from "lodash-es";
import { mesh } from "./equinumerosity-feast-figures";
import { addAll } from "@/lib/three-add";

export const TEAL = 0x2bb3a3;

/** A kobokan: a small clay bowl of water for washing hands, with a lime slice floating in it. */
export function makeKobokan() {
  const group = new THREE.Group();
  group.add(
    mesh(
      new THREE.CylinderGeometry(0.06, 0.042, 0.055, 18, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xb5653a, roughness: 0.7, side: THREE.DoubleSide }),
      0,
      0.03,
      0
    )
  );
  group.add(
    mesh(
      new THREE.CircleGeometry(0.042, 16),
      new THREE.MeshStandardMaterial({ color: 0xb5653a, roughness: 0.7 }),
      0,
      0.004,
      0
    ).rotateX(-Math.PI / 2)
  );
  group.add(
    mesh(
      new THREE.CircleGeometry(0.055, 18),
      new THREE.MeshStandardMaterial({ color: 0x8fc4cf, roughness: 0.1, metalness: 0.1 }),
      0,
      0.045,
      0
    ).rotateX(-Math.PI / 2)
  );
  group.add(
    mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.004, 10),
      new THREE.MeshStandardMaterial({ color: 0xa8c94a, roughness: 0.6 }),
      0.015,
      0.048,
      0.01
    )
  );
  return group;
}

export interface BowlParts {
  readonly group: THREE.Group;
  readonly glow: THREE.MeshStandardMaterial;
}

/** A kobokan set down at (x, z), with a glowing cord back to its diner at (dx, dz): one link of the matching. */
export function makeBowl(x: number, z: number, deltaX: number, deltaZ: number): BowlParts {
  const group = new THREE.Group();
  group.add(makeKobokan());
  const glow = new THREE.MeshStandardMaterial({
    color: TEAL,
    emissive: TEAL,
    emissiveIntensity: 0.6,
    transparent: true,
    opacity: 0.85,
  });
  const secondVector = new THREE.Vector3(deltaX - x, 0, deltaZ - z);
  const length = Math.max(0.05, secondVector.length() - 0.22);
  const firstVector = secondVector.normalize();
  const cord = mesh(
    new THREE.CylinderGeometry(0.009, 0.009, length, 6),
    glow,
    firstVector.x * (0.07 + length / 2),
    0.03,
    firstVector.z * (0.07 + length / 2)
  );
  cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), firstVector);
  group.add(cord);
  group.position.set(x, 0, z);
  return { group, glow };
}

/** Inaq Sinah's nampan of kobokan on a low woven stand (for the endless feast, a basket that never empties). */
export function makeStack(x: number, z: number, count: number, isBasket: boolean) {
  const group = new THREE.Group();
  const rattan = new THREE.MeshStandardMaterial({ color: 0xc9a35d, roughness: 0.8 });
  const trayRadius = 0.22;
  group.add(
    isBasket
      ? mesh(new THREE.CylinderGeometry(trayRadius, trayRadius * 0.8, 0.12, 24, 1, true), rattan, 0, 0.06, 0)
      : mesh(new THREE.CylinderGeometry(trayRadius, trayRadius, 0.04, 24), rattan, 0, 0.02, 0)
  );
  const createBowl = (bowlIndex: number) => {
    const layer = Math.floor(bowlIndex / 7);
    const colorIndex = bowlIndex % 7;
    const angle = colorIndex * (Math.PI / 3) + layer * (Math.PI / 6);
    const ringRadius = colorIndex === 0 ? 0 : 0.13;
    const bowl = makeKobokan();
    bowl.position.set(
      ringRadius * Math.cos(angle),
      (isBasket ? 0.01 : 0.04) + layer * 0.05,
      ringRadius * Math.sin(angle)
    );
    return bowl;
  };
  /** Seven bowls to a layer (one in the middle, six round it), each layer resting on the one below. */
  const bowls = map(range(count), createBowl);
  addAll(group, ...bowls);
  group.position.set(x, 0, z);
  return { group, bowls };
}
