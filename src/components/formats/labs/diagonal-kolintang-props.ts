import * as THREE from "three";
import { forEach } from "lodash-es";
import { mesh } from "./pairing-cabinet-props";

/** Bar spacing along a row (beats), row spacing back to front (songs), and how far Oma's row sits in front. */
export const BAR_GAP = 0.28;
export const ROW_GAP = 0.46;
export const ROW_RISE = 0.09;
export const OMA_Z = 0.72;
export const BAR_Y = 0.42;

/** Bar colours: struck (light cempaka wood), resting (dark wood), not played yet (ghost). */
export const WOOD = { strike: 0xf0cf8f, rest: 0x4a2d18, ghost: 0x8a8f98 };
export const GLOW = { diagonal: 0xffc24d, clash: 0xff5a3c, tune: 0x3fc1b0 };

/** x of beat n (1-based) in a row of `beats` bars. */
export const beatX = (beats: number, beat: number) => (beat - (beats + 1) / 2) * BAR_GAP;
/** z and lift of song row k (1-based): song 1 in front, later songs further back and a little higher. */
export const rowZ = (row: number) => -(row - 1) * ROW_GAP;
export const rowLift = (row: number) => (row - 1) * ROW_RISE;

/** A kolintang bar: a slab of wood across two rails, longer for the low beats at the left. */
export function makeBar(beats: number, beat: number) {
  const material = new THREE.MeshStandardMaterial({
    color: WOOD.rest,
    roughness: 0.55,
    emissive: GLOW.diagonal,
    emissiveIntensity: 0,
  });
  const length = 0.36 - (0.1 * (beat - 1)) / Math.max(1, beats - 1);
  const bar = mesh(new THREE.BoxGeometry(BAR_GAP * 0.78, 0.035, length), material, 0, 0, 0);
  return { bar, material };
}

/** The resonator box and two rails under one row of bars (a long trapezoid trough of dark wood). */
export function makeRowFrame(beats: number, frameMaterial: THREE.Material, railMaterial: THREE.Material) {
  const group = new THREE.Group();
  const frameWidth = beats * BAR_GAP + 0.12;
  const box = mesh(new THREE.BoxGeometry(frameWidth, 0.22, 0.3), frameMaterial, 0, -0.13, 0);
  group.add(box);
  const addSide = (side: number) =>
    group.add(mesh(new THREE.BoxGeometry(frameWidth, 0.025, 0.025), railMaterial, 0, -0.025, side * 0.1));
  forEach([-1, 1], addSide);
  return group;
}

/** Oma Tine's mallet: a bamboo stick with a cloth-wrapped head; the group's origin is the head. */
export function makeMallet() {
  const group = new THREE.Group();
  const head = mesh(
    new THREE.SphereGeometry(0.05, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xb8322a, roughness: 0.85 }),
    0,
    0,
    0
  );
  const stick = mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9c08f, roughness: 0.6 }),
    0,
    0.03,
    0.24
  );
  stick.rotation.x = Math.PI / 2 - 0.35;
  group.add(head, stick);
  return group;
}

/** The hall of the sanggar: wooden floor, warm lamps, a mountain-blue backdrop. */
export function addHall(scene: THREE.Scene, root: THREE.Group) {
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a1a10, 0.95));
  const key = new THREE.DirectionalLight(0xfff1dc, 1.2);
  key.position.set(2, 5, 4);
  const lamp = new THREE.PointLight(0xffc27a, 10, 9, 1.4);
  lamp.position.set(-1.6, 2.4, 1.6);
  scene.add(key, lamp);
  const floor = mesh(
    new THREE.PlaneGeometry(9, 7),
    new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.8 }),
    0,
    -0.3,
    -0.8
  );
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
}
