import * as THREE from "three";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { place } from "./sculpt-mirror-shelf";

/** Materials of the Kapuas bank on the night before Lebaran: the teak/rattan bundle plus water, soil, smoke, flame and lamps. */
export interface CannonMats extends BadgeMats {
  readonly water: THREE.MeshStandardMaterial;
  readonly soil: THREE.MeshStandardMaterial;
  readonly log: THREE.MeshStandardMaterial;
  readonly smoke: THREE.MeshStandardMaterial;
  readonly flame: THREE.MeshStandardMaterial;
  readonly ring: THREE.MeshBasicMaterial;
  readonly lampOn: THREE.MeshStandardMaterial;
  readonly lampOff: THREE.MeshStandardMaterial;
  readonly flip: THREE.MeshStandardMaterial;
  readonly teal: THREE.MeshStandardMaterial;
}

/** Six numbered cannons in a row on the near bank (scene units), how steeply they point up over the river, and the log size. */
export const COUNT = 6;
export const GAP = 0.6;
export const TILT = 0.55;
export const LOG_LEN = 0.9;
export const LOG_R = 0.1;
/** Height of a cannon's axis above the deck, and the deck's thickness. */
export const AXIS_Y = 0.24;
export const DECK_H = 0.06;

/** x of cannon n (1 … COUNT), centred on the deck. */
export const cannonX = (n: number) => (n - (COUNT + 1) / 2) * GAP;

/** Where the mouth of cannon n is, in the deck's frame (deck top at y = 0). */
export const muzzleOf = (n: number) =>
  new THREE.Vector3(cannonX(n), AXIS_Y + Math.sin(TILT) * (LOG_LEN / 2), -Math.cos(TILT) * (LOG_LEN / 2));

export function createCannonMats(pbr: SharedPBRPack): CannonMats {
  const badge = createBadgeMats(pbr);
  return {
    ...badge,
    water: new THREE.MeshStandardMaterial({ color: 0x24496b, roughness: 0.2, metalness: 0.4 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.95 }),
    log: badge.darkTeak,
    smoke: new THREE.MeshStandardMaterial({ color: 0xe4e7ee, roughness: 1, transparent: true, opacity: 0.6, depthWrite: false }),
    flame: new THREE.MeshStandardMaterial({ color: 0xffd36b, emissive: 0xffa22e, emissiveIntensity: 1.8, transparent: true, opacity: 0.9 }),
    ring: new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    lampOn: new THREE.MeshStandardMaterial({ color: 0xffd36b, emissive: 0xffb02e, emissiveIntensity: 1.6 }),
    lampOff: new THREE.MeshStandardMaterial({ color: 0x3a3a42, roughness: 0.5 }),
    flip: new THREE.MeshStandardMaterial({ color: 0xff8a6b, emissive: 0xf06449, emissiveIntensity: 1.5 }),
    teal: new THREE.MeshStandardMaterial({ color: 0x49b6c6, emissive: 0x1f6f7a, emissiveIntensity: 0.6 }),
  };
}

/** A painted number plate (cannon numbers, row names), facing +z. */
export function plate(text: string, bg: string, fg = "#2a1a10", w = 0.16, h = 0.09) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 72;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 72);
    ctx.fillStyle = fg;
    ctx.font = "bold 44px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 39);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return place(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 0, 0);
}
