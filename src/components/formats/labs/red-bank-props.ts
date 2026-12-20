import * as THREE from "three";
import { forEach, map, range } from "lodash-es";

/** Spacing of the cannons, where they stand, how far the river reaches, and the far-bank record board (scene units). */
export const GAP = 0.56;
export const CANNON_Z = 1.0;
export const TILT = 0.45;
export const LOG_LENGTH = 1.05;
export const FAR_Z = -2.7;
export const LAMP_GAP = 0.2;
export const BOARD_Y = 0.35;

export const mesh = <MeshMaterial extends THREE.Material>(
  geometry: THREE.BufferGeometry,
  material: MeshMaterial,
  x: number,
  y: number,
  z: number
) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** The night riverbank: dim moonlight, a warm glow by the cannons, the near bank and its deck, the dark Kapuas, and the far bank with houses. */
export function addRiverbank(scene: THREE.Scene, root: THREE.Group, width: number, fog: number) {
  scene.fog = new THREE.Fog(fog, 7, 16);
  scene.add(new THREE.HemisphereLight(0x8aa0d8, 0x1a120c, 0.7));
  const moon = new THREE.DirectionalLight(0xc8d6ff, 0.6);
  moon.position.set(-3, 5, -2);
  const glow = new THREE.PointLight(0xffb45a, 10, 7, 1.5);
  glow.position.set(0, 1.4, CANNON_Z + 0.9);
  scene.add(moon, glow);
  const soil = new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.95 });
  const deck = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.8 });
  const water = new THREE.MeshStandardMaterial({ color: 0x1b3a5c, roughness: 0.25, metalness: 0.35 });
  const bankWidth = width + 6;
  root.add(mesh(new THREE.BoxGeometry(bankWidth, 0.3, 2.2), soil, 0, -0.15, CANNON_Z + 0.6));
  const addRoot = (index: number) =>
    root.add(mesh(new THREE.BoxGeometry(0.46, 0.04, 1.3), deck, index * 0.5, 0.02, CANNON_Z + 0.2));
  forEach(range(-Math.ceil(bankWidth / 0.5), Math.ceil(bankWidth / 0.5)), addRoot);
  const river = mesh(new THREE.PlaneGeometry(bankWidth, 3.4), water, 0, -0.08, -1.0);
  river.rotation.x = -Math.PI / 2;
  root.add(river, mesh(new THREE.BoxGeometry(bankWidth, 0.3, 1.6), soil, 0, -0.1, FAR_Z - 0.6));
  const wall = new THREE.MeshStandardMaterial({ color: 0x2a2430, roughness: 0.9 });
  const lit = new THREE.MeshStandardMaterial({ color: 0xffd88a, emissive: 0xffb84d, emissiveIntensity: 1.2 });
  const addFarHouse = (index: number) => {
    const x = index * 1.1 + (index % 2) * 0.2;
    root.add(mesh(new THREE.BoxGeometry(0.7, 0.5, 0.5), wall, x, 0.3, FAR_Z - 1.1));
    root.add(mesh(new THREE.PlaneGeometry(0.12, 0.12), lit, x + 0.15, 0.35, FAR_Z - 0.84));
  };
  forEach(range(-5, 6), addFarHouse);
}

/** Materials of a log cannon: the hollowed trunk, rattan bindings, the cradle, and the muzzle effects. */
export function cannonMaterials() {
  return {
    log: new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.85 }),
    band: new THREE.MeshStandardMaterial({ color: 0xc9a25a, roughness: 0.6 }),
    cradle: new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.9 }),
    /** The cannons past the last numbered one, fading into the night: the row has no last cannon. */
    ghost: new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.85, transparent: true, opacity: 0.3 }),
  };
}

/** One log cannon on its cradle, pointing up over the river; returns its moving pieces (light, smoke, sound ring) and its click target. */
export function makeCannon(materials: ReturnType<typeof cannonMaterials>, isGhost = false) {
  const group = new THREE.Group();
  const barrel = new THREE.Group();
  const log = mesh(
    new THREE.CylinderGeometry(0.12, 0.13, LOG_LENGTH, 18),
    isGhost ? materials.ghost : materials.log,
    0,
    0,
    0
  );
  log.rotation.x = Math.PI / 2;
  const createBarrelBand = (z: number) => mesh(new THREE.TorusGeometry(0.128, 0.014, 6, 20), materials.band, 0, 0, z);
  barrel.add(log, ...map([-0.35, 0, 0.35], createBarrelBand));
  barrel.rotation.x = TILT;
  barrel.position.y = 0.32;
  const createCradleBlock = (z: number) => mesh(new THREE.BoxGeometry(0.3, 0.26, 0.06), materials.cradle, 0, 0.13, z);
  group.add(barrel, ...map([-0.3, 0.3], createCradleBlock));

  const muzzle = new THREE.Vector3(0, 0.32 + Math.sin(TILT) * (LOG_LENGTH / 2), -Math.cos(TILT) * (LOG_LENGTH / 2));
  const flash = mesh(
    new THREE.SphereGeometry(0.16, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0 }),
    muzzle.x,
    muzzle.y,
    muzzle.z - 0.05
  );
  const createPuff = () =>
    mesh(
      new THREE.SphereGeometry(0.14, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xd8dde6, transparent: true, opacity: 0, roughness: 1 }),
      muzzle.x,
      muzzle.y,
      muzzle.z
    );
  const puffs = map(range(3), createPuff);
  const ring = mesh(
    new THREE.TorusGeometry(0.22, 0.012, 6, 40),
    new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0 }),
    muzzle.x,
    muzzle.y,
    muzzle.z - 0.1
  );
  ring.rotation.x = TILT;
  const hit = mesh(new THREE.BoxGeometry(0.36, 0.7, 1.1), new THREE.MeshBasicMaterial({ visible: false }), 0, 0.35, 0);
  group.add(flash, ...puffs, ring, hit);
  return { group, flash, puffs, ring, hit, muzzle };
}

/** A simple standing figure (Wak Dolah on the near bank, Kak Ros by her board on the far bank). */
export function makeFigure(cloth: number, cap: number) {
  const group = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: cloth, roughness: 0.8 });
  group.add(mesh(new THREE.CapsuleGeometry(0.1, 0.32, 4, 10), body, 0, 0.3, 0));
  group.add(
    mesh(
      new THREE.SphereGeometry(0.085, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.7 }),
      0,
      0.62,
      0
    )
  );
  group.add(
    mesh(
      new THREE.CylinderGeometry(0.07, 0.08, 0.07, 14),
      new THREE.MeshStandardMaterial({ color: cap, roughness: 0.7 }),
      0,
      0.69,
      0
    )
  );
  return group;
}
