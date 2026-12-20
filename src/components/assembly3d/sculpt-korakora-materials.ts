import * as THREE from "three";
import { map, round } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";
import { TERNATE_BERTHS, TIDORE_BERTHS } from "./sculpt-korakora-example";

/** Materials of the strait: the teak bundle plus sea, two shores, two volcanoes, the two fleets' hulls, buoys, star. */
export interface KorakoraMaterials extends BadgeMaterials {
  readonly sea: THREE.MeshStandardMaterial;
  readonly sand: THREE.MeshStandardMaterial;
  readonly grass: THREE.MeshStandardMaterial;
  readonly volcano: THREE.MeshStandardMaterial;
  readonly rock: THREE.MeshStandardMaterial;
  readonly ternate: THREE.MeshStandardMaterial;
  readonly tidore: THREE.MeshStandardMaterial;
  readonly buoy: THREE.MeshStandardMaterial;
  readonly star: THREE.MeshStandardMaterial;
  readonly shirt: THREE.MeshStandardMaterial;
  readonly skin: THREE.MeshStandardMaterial;
}

export function createKorakoraMaterials(surface: SharedSurfacePack): KorakoraMaterials {
  const plain = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });
  return {
    ...createBadgeMaterials(surface),
    sea: new THREE.MeshStandardMaterial({
      color: 0x3f9db0,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
    }),
    sand: plain(0xe3cd9a, 0.95),
    grass: plain(0x6f9a4a, 0.9),
    volcano: plain(0x5d6b4c, 0.95),
    rock: plain(0x8a7d6a, 0.9),
    ternate: plain(0xc0432f, 0.5),
    tidore: plain(0x1f7f78, 0.5),
    buoy: new THREE.MeshStandardMaterial({
      color: 0xe8442e,
      emissive: 0x5a120a,
      emissiveIntensity: 0.4,
      roughness: 0.4,
    }),
    star: new THREE.MeshStandardMaterial({
      color: 0xffd36b,
      emissive: 0xffb020,
      emissiveIntensity: 1.1,
      roughness: 0.25,
    }),
    shirt: plain(0xf1ece0, 0.8),
    skin: plain(0x9a6a45, 0.7),
  };
}

/** Shore edges at ±SHORE_X; finger piers reach in to ±PIER_X, where the boats moor at ±MOOR_X. */
export const SHORE_X = 1.35;
export const PIER_X = 0.98;
export const MOOR_X = 0.78;
export const BERTH_GAP = 0.48;
/** z of the i-th berth of a harbour (0-based, back to front). */
export const berthZ = (index: number) => round((index - 2.5) * BERTH_GAP, 2);

export const ternateZ = (berth: number) => berthZ(berth - 1);
export const tidoreZ = (z: number) => berthZ(z + 2);

/** A small wooden sign with a berth number, facing +z. */
export function numberPlate(text: string, width = 0.2, height = 0.13) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = Math.round((256 * height) / width);
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#f4e6c4";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#5a3a1e";
    context.lineWidth = 10;
    context.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
    context.fillStyle = "#3b2414";
    context.font = "bold 110px Georgia, serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, canvas.width / 2, canvas.height / 2 + 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return place(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
    0,
    0,
    0
  );
}

type Side = "ternate" | "tidore";

export const berthsOf = (side: Side) => {
  const createBerth = (berth: number) => ({ berth, z: side === "ternate" ? ternateZ(berth) : tidoreZ(berth) });
  return map(side === "ternate" ? TERNATE_BERTHS : TIDORE_BERTHS, createBerth);
};
