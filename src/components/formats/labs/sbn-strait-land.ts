import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { ROW_Z } from "./sbn-strait-layout";
import { mesh } from "./sbn-strait-props";
import { addAll } from "@/lib/three-add";

/** Gamalama (Ternate) and Kiematubu (Tidore): where each cone stands, its radius and height. */
export interface Peak {
  readonly x: number;
  readonly z: number;
  readonly r: number;
  readonly h: number;
}

/** A volcano: green lower slopes, a bare brown crown, a wisp of cloud at the top. */
function volcano(p: Peak) {
  const g = new THREE.Group();
  const green = new THREE.MeshStandardMaterial({ color: 0x5f8f4e, roughness: 0.9, flatShading: true });
  const crown = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.95, flatShading: true });
  g.add(mesh(new THREE.ConeGeometry(p.r, p.h * 0.72, 18, 3), green, 0, (p.h * 0.72) / 2, 0));
  g.add(mesh(new THREE.CylinderGeometry(p.r * 0.06, p.r * 0.32, p.h * 0.32, 14), crown, 0, p.h * 0.84, 0));
  const cloud = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.8 });
  forEach([-1, 0, 1], (i) => g.add(mesh(new THREE.SphereGeometry(p.r * (0.14 - Math.abs(i) * 0.03), 10, 8), cloud, i * p.r * 0.16, p.h * 1.02, 0)));
  g.position.set(p.x, 0, p.z);
  return g;
}

/** An island's shore: a sandy beach along the harbour row, green land behind it, a few palms. */
function shore(side: "ternate" | "tidore", left: number, right: number, depth: number) {
  const s = side === "ternate" ? -1 : 1;
  const w = right - left + 5;
  const cx = (left + right) / 2;
  const sand = new THREE.MeshStandardMaterial({ color: 0xe6d3a3, roughness: 0.95 });
  const land = new THREE.MeshStandardMaterial({ color: 0x8fb070, roughness: 0.95 });
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(w, 0.1, 0.7), sand, cx, 0.0, s * (ROW_Z + 0.15)));
  g.add(mesh(new THREE.BoxGeometry(w, 0.14, depth), land, cx, 0.02, s * (ROW_Z + 0.5 + depth / 2)));
  const trunk = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.9 });
  const frond = new THREE.MeshStandardMaterial({ color: 0x3f7a3f, roughness: 0.8, flatShading: true });
  forEach(range(4), (i) => {
    const x = i % 2 === 0 ? left - 1.1 - i * 0.25 : right + 1.1 + i * 0.2;
    const palm = new THREE.Group();
    palm.add(mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.6, 6), trunk, 0, 0.3, 0));
    palm.add(mesh(new THREE.ConeGeometry(0.22, 0.12, 6), frond, 0, 0.62, 0));
    palm.position.set(x, 0.07, s * (ROW_Z + 0.35 + (i % 3) * 0.2));
    g.add(palm);
  });
  return g;
}

/** Om Yusuf, the old navigator, standing on the rock of Maitara in the strait. */
function navigator(x: number) {
  const g = new THREE.Group();
  const rock = new THREE.MeshStandardMaterial({ color: 0x9a8a72, roughness: 1, flatShading: true });
  g.add(mesh(new THREE.DodecahedronGeometry(0.45, 0), rock, 0, -0.18, 0));
  g.add(mesh(new THREE.CapsuleGeometry(0.07, 0.24, 4, 8), new THREE.MeshStandardMaterial({ color: 0x2f4f6f, roughness: 0.8 }), 0, 0.38, 0));
  g.add(mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.7 }), 0, 0.6, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.7 }), 0, 0.66, 0));
  const arm = mesh(new THREE.CapsuleGeometry(0.02, 0.2, 3, 6), new THREE.MeshStandardMaterial({ color: 0x2f4f6f }), 0.09, 0.55, 0);
  arm.rotation.z = -0.9;
  g.add(arm);
  g.position.set(x, 0.12, 0);
  return g;
}

/** The guiding star over Om Yusuf: a gold eight-pointed star and a soft halo. */
function star(x: number, y: number) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xffd36b, emissive: 0xffb02e, emissiveIntensity: 1.2, roughness: 0.3 });
  const a = mesh(new THREE.OctahedronGeometry(0.16, 0), gold, 0, 0, 0);
  a.scale.set(1, 1, 0.35);
  const b = a.clone();
  b.rotation.z = Math.PI / 4;
  const halo = mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.25, depthWrite: false }), 0, 0, 0);
  g.add(a, b, halo);
  g.position.set(x, y, 0);
  return { group: g, gold, halo };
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
  const water = mesh(new THREE.PlaneGeometry(right - left + 14, 16), new THREE.MeshStandardMaterial({ color: 0x4f9fb0, roughness: 0.3, metalness: 0.1 }), (left + right) / 2, -0.02, 0);
  water.rotation.x = -Math.PI / 2;
  root.add(water, shore("ternate", left, right, 3.6), shore("tidore", left, right, 3.2));

  const span = right - left;
  const gamalama: Peak = { x: left + span * 0.3, z: -(ROW_Z + 3.0), r: 1.5, h: 1.8 };
  const kiematubu: Peak = { x: left + span * 0.72, z: ROW_Z + 2.4, r: 0.95, h: 1.1 };
  root.add(volcano(gamalama), volcano(kiematubu));

  const yusufX = left - 1.25;
  root.add(navigator(yusufX));
  const s = star(yusufX, 1.45);
  root.add(s.group);

  const mist = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false });
  if (mistFrom !== null) {
    const w = right - mistFrom + 0.9;
    forEach([-1, 1], (side) => addAll(root, ...map(range(3), (i) => mesh(new THREE.BoxGeometry(w, 0.35 + i * 0.1, 0.9), mist, mistFrom + w / 2 - 0.25, 0.12 + i * 0.05, side * (ROW_Z - 0.2 + i * 0.25)))));
  }
  return { gamalama, kiematubu, yusufX, star: s };
}
