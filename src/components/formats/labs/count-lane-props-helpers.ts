import * as THREE from "three";
import { mesh } from "./red-bank-props";

/** Pastel walls of the houses, in lane order, and the colour of each house's ribbons. */
export const WALLS = [0xf3e1a6, 0xd9ead3, 0xf6d7c3, 0xe3e0f2, 0xf2ecd8, 0xcfe3e8];

/** A tall bamboo pole with a long hanging banner (umbul-umbul), as raised for a Betawi wedding. Origin at its foot. */
export function makeUmbul() {
  const group = new THREE.Group();
  group.add(
    mesh(
      new THREE.CylinderGeometry(0.014, 0.018, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: 0xc9a35d, roughness: 0.6 }),
      0,
      0.6,
      0
    )
  );
  const cloth = new THREE.MeshStandardMaterial({
    color: 0xf2b632,
    emissive: 0x7a4a08,
    emissiveIntensity: 0.25,
    side: THREE.DoubleSide,
  });
  const banner = mesh(new THREE.PlaneGeometry(0.12, 0.62), cloth, 0.07, 0.82, 0);
  const stripe = mesh(
    new THREE.PlaneGeometry(0.12, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xd9543a, side: THREE.DoubleSide }),
    0.07,
    1.05,
    0.002
  );
  group.add(banner, stripe, mesh(new THREE.ConeGeometry(0.03, 0.1, 8), cloth, 0, 1.24, 0));
  group.scale.set(1, 0.001, 1);
  return group;
}
