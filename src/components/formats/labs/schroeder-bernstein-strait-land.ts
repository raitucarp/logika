import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { ROW_Z } from "./schroeder-bernstein-strait-layout";
import { mesh } from "./schroeder-bernstein-strait-props";
import { addAll } from "@/lib/three-add";
import { shore } from "./schroeder-bernstein-strait-land-helpers";
import { navigator } from "./schroeder-bernstein-navigator";

/** Gamalama (Ternate) and Kiematubu (Tidore): where each cone stands, its radius and height. */
export interface Peak {
  readonly x: number;
  readonly z: number;
  readonly radius: number;
  readonly height: number;
}

/** A volcano: green lower slopes, a bare brown crown, a wisp of cloud at the top. */
function volcano(peak: Peak) {
  const group = new THREE.Group();
  const green = new THREE.MeshStandardMaterial({ color: 0x5f8f4e, roughness: 0.9, flatShading: true });
  const crown = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.95, flatShading: true });
  group.add(
    mesh(new THREE.ConeGeometry(peak.radius, peak.height * 0.72, 18, 3), green, 0, (peak.height * 0.72) / 2, 0)
  );
  group.add(
    mesh(
      new THREE.CylinderGeometry(peak.radius * 0.06, peak.radius * 0.32, peak.height * 0.32, 14),
      crown,
      0,
      peak.height * 0.84,
      0
    )
  );
  const cloud = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.8 });
  const addCloudOffset = (cloudOffset: number) =>
    group.add(
      mesh(
        new THREE.SphereGeometry(peak.radius * (0.14 - Math.abs(cloudOffset) * 0.03), 10, 8),
        cloud,
        cloudOffset * peak.radius * 0.16,
        peak.height * 1.02,
        0
      )
    );
  forEach([-1, 0, 1], addCloudOffset);
  group.position.set(peak.x, 0, peak.z);
  return group;
}

/** The guiding star over Om Yusuf: a gold eight-pointed star and a soft halo. */
function star(x: number, y: number) {
  const group = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({
    color: 0xffd36b,
    emissive: 0xffb02e,
    emissiveIntensity: 1.2,
    roughness: 0.3,
  });
  const firstMesh = mesh(new THREE.OctahedronGeometry(0.16, 0), gold, 0, 0, 0);
  firstMesh.scale.set(1, 1, 0.35);
  const secondMesh = firstMesh.clone();
  secondMesh.rotation.z = Math.PI / 4;
  const halo = mesh(
    new THREE.SphereGeometry(0.3, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.25, depthWrite: false }),
    0,
    0,
    0
  );
  group.add(firstMesh, secondMesh, halo);
  group.position.set(x, y, 0);
  return { group, gold, halo };
}

/**
 * The strait between Ternate (back) and Tidore (front) by day: warm light, sea, both shores, Gamalama and
 * Kiematubu, Om Yusuf on Maitara with his star, and a band of sea mist past the berths shown.
 */
export function addStrait(scene: THREE.Scene, root: THREE.Group, left: number, right: number, mistFrom: number | null) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x6a8a8a, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.6);
  sun.position.set(3, 6, 4);
  scene.add(sun);
  const water = mesh(
    new THREE.PlaneGeometry(right - left + 14, 16),
    new THREE.MeshStandardMaterial({ color: 0x4f9fb0, roughness: 0.3, metalness: 0.1 }),
    (left + right) / 2,
    -0.02,
    0
  );
  water.rotation.x = -Math.PI / 2;
  root.add(water, shore("ternate", left, right, 3.6), shore("tidore", left, right, 3.2));

  const span = right - left;
  const gamalama: Peak = { x: left + span * 0.3, z: -(ROW_Z + 3.0), radius: 1.5, height: 1.8 };
  const kiematubu: Peak = { x: left + span * 0.72, z: ROW_Z + 2.4, radius: 0.95, height: 1.1 };
  root.add(volcano(gamalama), volcano(kiematubu));

  const yusufX = left - 1.25;
  root.add(navigator(yusufX));
  const starRig = star(yusufX, 1.45);
  root.add(starRig.group);

  const mist = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false });
  if (mistFrom !== null) {
    const mistWidth = right - mistFrom + 0.9;
    const addAllSide = (side: number) => {
      const createMistBank = (index: number) =>
        mesh(
          new THREE.BoxGeometry(mistWidth, 0.35 + index * 0.1, 0.9),
          mist,
          mistFrom + mistWidth / 2 - 0.25,
          0.12 + index * 0.05,
          side * (ROW_Z - 0.2 + index * 0.25)
        );
      return addAll(root, ...map(range(3), createMistBank));
    };
    forEach([-1, 1], addAllSide);
  }
  return { gamalama, kiematubu, yusufX, star: starRig };
}
