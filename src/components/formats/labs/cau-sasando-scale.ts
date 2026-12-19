import * as THREE from "three";
import { find, forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { hitBox, mesh, std, type SasKey } from "./cau-sasando-props";

/** The bamboo scale stands at x = SCALE.x; values in view run from SCALE.y0 (bottom) to SCALE.y1 (top). */
export const SCALE = { x: 0.8, y0: 0.24, y1: 2.0, w: 0.13 };
const TICKS = 34;

/** The part of the number line in view: its centre and half its height. */
export interface SasWindow {
  readonly mid: number;
  readonly half: number;
}

export const yOf = ({ mid, half }: SasWindow, v: number) => SCALE.y0 + ((v - (mid - half)) / (2 * half)) * (SCALE.y1 - SCALE.y0);
/** Height of a share t of the view (0 bottom, 1 top). */
export const yAt = (t: number) => SCALE.y0 + t * (SCALE.y1 - SCALE.y0);

export interface ScaleRig {
  readonly ticks: THREE.Mesh[];
  readonly f: THREE.Group;
  readonly g: THREE.Group;
  readonly a: THREE.Group;
  readonly lub: THREE.Mesh;
  readonly glow: Record<"f" | "g" | "a" | "lub", THREE.MeshStandardMaterial[]>;
  readonly aMat: THREE.MeshStandardMaterial;
  readonly targets: THREE.Mesh[];
  readonly group: THREE.Group;
}

/** A pointer: a wedge on the scale's right edge pointing left at its value, with a hairline across the scale. */
function pointer(color: number, key: SasKey) {
  const mat = std(color, { emissive: 0x000000, roughness: 0.4 });
  const wedge = mesh(new THREE.ConeGeometry(0.07, 0.16, 3), mat, SCALE.w / 2 + 0.1, 0, 0.03);
  wedge.rotation.z = Math.PI / 2;
  const hair = mesh(new THREE.BoxGeometry(SCALE.w + 0.04, 0.008, 0.01), mat, 0, 0, 0.03);
  const hit = hitBox(0.3, 0.16, 0.12, key);
  hit.position.x = SCALE.w / 2 + 0.08;
  return { group: addAll(new THREE.Group(), wedge, hair, hit), mat, hit };
}

/**
 * The bamboo scale beside the sasando: a slat with a pool of ticks (placed each frame for the part in view), f's
 * coral pointer, g's teal pointer, the gold diamond of the midpoint a_n, and a gold band at sup S.
 */
export function makeScale(): ScaleRig {
  const slat = mesh(new THREE.BoxGeometry(SCALE.w, SCALE.y1 - SCALE.y0 + 0.2, 0.04), std(0xe2c27a, { roughness: 0.55 }), 0, (SCALE.y0 + SCALE.y1) / 2, 0);
  const foot = mesh(new THREE.BoxGeometry(0.4, 0.06, 0.3), std(0x6b4226), 0, 0.03, 0);
  const post = mesh(new THREE.BoxGeometry(0.05, SCALE.y0 - 0.1, 0.05), std(0x6b4226), 0, (SCALE.y0 - 0.04) / 2, 0);
  const ink = std(0x3b2414);
  const ticks = map(range(TICKS), () => mesh(new THREE.BoxGeometry(1, 0.006, 0.006), ink, 0, 0, 0.024));
  const f = pointer(0xe06a4f, "f");
  const g = pointer(0x2a9d8f, "g");
  const aMat = std(0xe2b23c, { emissive: 0x000000, roughness: 0.35, transparent: true });
  const diamond = mesh(new THREE.OctahedronGeometry(0.055), aMat, -SCALE.w / 2 - 0.08, 0, 0.03);
  const aHair = mesh(new THREE.BoxGeometry(SCALE.w + 0.02, 0.006, 0.01), aMat, 0, 0, 0.034);
  const aHit = hitBox(0.22, 0.14, 0.12, "a");
  aHit.position.x = -SCALE.w / 2 - 0.08;
  const a = addAll(new THREE.Group(), diamond, aHair, aHit);
  const lubMat = std(0xf2c14e, { transparent: true, opacity: 0.55, emissive: 0x7a4a10, emissiveIntensity: 0.4, depthWrite: false });
  const lub = mesh(new THREE.BoxGeometry(SCALE.w + 0.12, 0.018, 0.05), lubMat);
  lub.userData.key = "lub";
  const group = addAll(new THREE.Group(), slat, foot, post, ...ticks, f.group, g.group, a, lub);
  group.position.x = SCALE.x;
  return {
    ticks, f: f.group, g: g.group, a, lub, aMat, group,
    glow: { f: [f.mat], g: [g.mat], a: [aMat], lub: [lubMat] },
    targets: [f.hit, g.hit, aHit, lub],
  };
}

/** The tick spacing for a view of height `span`: 1, 2 or 5 times a power of ten, at most about 30 ticks. */
export function tickStep(span: number) {
  const base = 10 ** Math.floor(Math.log10(span / 30));
  return find([base, 2 * base, 5 * base], (s) => span / s <= 30) ?? 10 * base;
}

/** Puts the pool of ticks on the multiples of the tick step in view; every fifth is longer. */
export function placeTicks(rig: ScaleRig, w: SasWindow) {
  const step = tickStep(2 * w.half);
  const first = Math.ceil((w.mid - w.half) / step);
  forEach(rig.ticks, (t, i) => {
    const k = first + i;
    const y = yOf(w, k * step);
    t.visible = y <= SCALE.y1 + 0.08;
    t.position.y = y;
    t.scale.x = k % 5 === 0 ? SCALE.w * 0.85 : SCALE.w * 0.45;
    t.position.x = -SCALE.w / 2 + t.scale.x / 2;
  });
}
