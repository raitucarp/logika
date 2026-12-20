import * as THREE from "three";
import { forEach, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { makeScreenLabel } from "./zig-three-fit";
import { TAG_LIFT, type FlagSpot } from "./field-beach-layout";
import type { FieldTone } from "./field-describe";

/** A flag's look: before the inspection, then passed, waiting for a proof, or failed. */
export type FlagTone = FieldTone | "idle";
export const FLAG_TONES: FlagTone[] = ["idle", "ok", "wait", "bad"];

/** Cloth colour of each tone (green, amber, red), and the tag's background and text. */
export const CLOTH: Record<FlagTone, number> = { idle: 0xd9d1bf, ok: 0x2f8a4e, wait: 0xe5a823, bad: 0xc8392b };
const TAG: Record<FlagTone, [string, string]> = {
  idle: ["#5e4a36", "#fbefd6"],
  ok: ["#256f3f", "#ffffff"],
  wait: ["#d99a17", "#2a1a08"],
  bad: ["#b3321f", "#ffffff"],
};

export const CLOTH_WIDTH = 0.36;
const CLOTH_HEIGHT = 0.24;
/** Height of the cloth's centre when lowered (at half-mast it waits for the inspection). */
export const CLOTH_LOW = 0.32;

export interface FlagRig {
  readonly group: THREE.Group;
  readonly cloth: THREE.Mesh;
  readonly clothMaterial: THREE.MeshStandardMaterial;
  readonly ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly hit: THREE.Mesh;
  /** One tag per tone; only the current tone's is shown. */
  readonly tags: Record<FlagTone, THREE.Sprite>;
  readonly pole: number;
  /** Eased state: how high the cloth is (0 lowered, 1 at the top), and the hover/pick glow. */
  raise: number;
  glow: number;
}

/**
 * Flag `key` of Indah's list on its bamboo pole in the sand: a cloth that runs up the pole, a ring on the sand
 * for hover and choice, an invisible pick box, and a screen-sized tag above the top reading its code (plus a mark
 * of its verdict once raised: `marks` by tone).
 */
export function makeFlag(spot: FlagSpot, key: number, code: string, marks: Record<FlagTone, string>): FlagRig {
  const group = new THREE.Group();
  group.position.set(spot.x, 0, spot.z);
  const bamboo = new THREE.MeshStandardMaterial({ color: 0xc9a85e, roughness: 0.6 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, spot.pole, 8), bamboo);
  pole.position.y = spot.pole / 2;
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.3, metalness: 0.6 })
  );
  finial.position.y = spot.pole + 0.02;
  const clothMaterial = new THREE.MeshStandardMaterial({
    color: CLOTH.idle,
    roughness: 0.8,
    side: THREE.DoubleSide,
    emissive: 0xffffff,
    emissiveIntensity: 0,
  });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(CLOTH_WIDTH, CLOTH_HEIGHT, 6, 1), clothMaterial);
  cloth.position.set(CLOTH_WIDTH / 2 + 0.02, CLOTH_LOW, 0);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.22, 36),
    new THREE.MeshBasicMaterial({
      color: 0xe6b84a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.01;
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, spot.pole + 0.2, 0.3),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.set(0.14, (spot.pole + 0.2) / 2, 0);
  hit.userData.key = key;
  const tagFor = (tone: FlagTone) => {
    const [background, foreground] = TAG[tone];
    const tag = makeScreenLabel(marks[tone] ? `${code} ${marks[tone]}` : code, background, foreground);
    tag.position.set(0, spot.pole + TAG_LIFT, 0);
    tag.center.set(0.5, 0);
    tag.visible = tone === "idle";
    return tag;
  };
  const tags = { idle: tagFor("idle"), ok: tagFor("ok"), wait: tagFor("wait"), bad: tagFor("bad") };
  const readToneTag = (flagTone: FlagTone) => tags[flagTone];
  addAll(group, pole, finial, cloth, ring, hit, ...map(FLAG_TONES, readToneTag));
  return { group, cloth, clothMaterial, ring, hit, tags, pole: spot.pole, raise: 0, glow: 0 };
}

/** Ripples the cloth a little, as the sea breeze takes it (vertex x stays, z waves along the cloth). */
export function waveCloth(flag: FlagRig, elapsed: number, phase: number) {
  const position = flag.cloth.geometry.attributes.position;
  const rippleVertex = (_: unknown, index: number) => {
    const x = position.getX(index) + CLOTH_WIDTH / 2;
    position.setZ(index, Math.sin(elapsed * 3 + phase + x * 9) * 0.03 * (x / CLOTH_WIDTH));
  };
  forEach(Array.from({ length: position.count }), rippleVertex);
  position.needsUpdate = true;
}
