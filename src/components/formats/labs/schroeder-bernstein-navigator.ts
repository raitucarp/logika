import * as THREE from "three";
import { mesh } from "./schroeder-bernstein-strait-props";

/** Om Yusuf, the old navigator, standing on the rock of Maitara in the strait. */
export function navigator(x: number) {
  const group = new THREE.Group();
  const rock = new THREE.MeshStandardMaterial({ color: 0x9a8a72, roughness: 1, flatShading: true });
  group.add(mesh(new THREE.DodecahedronGeometry(0.45, 0), rock, 0, -0.18, 0));
  group.add(
    mesh(
      new THREE.CapsuleGeometry(0.07, 0.24, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0x2f4f6f, roughness: 0.8 }),
      0,
      0.38,
      0
    )
  );
  group.add(
    mesh(
      new THREE.SphereGeometry(0.06, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.7 }),
      0,
      0.6,
      0
    )
  );
  group.add(
    mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 0.05, 12),
      new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.7 }),
      0,
      0.66,
      0
    )
  );
  const arm = mesh(
    new THREE.CapsuleGeometry(0.02, 0.2, 3, 6),
    new THREE.MeshStandardMaterial({ color: 0x2f4f6f }),
    0.09,
    0.55,
    0
  );
  arm.rotation.z = -0.9;
  group.add(arm);
  group.position.set(x, 0.12, 0);
  return group;
}
