import * as THREE from "three";
import { map, range } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { place } from "./sculpt-mirror-shelf";
import { lontarTexture } from "@/components/formats/labs/cau-sasando-props";
import { decimalsOf, term } from "@/components/formats/labs/cau-seq";
import { bisect } from "@/components/formats/labs/cau-bisect";
import { toNum } from "@/components/formats/labs/cau-rat";

/** Materials of Bapa Lodo's yard on Rote: the teak bundle plus bamboo, strings, lontar leaf and the tuning colours. */
export interface SasandoMats extends BadgeMats {
  readonly sand: THREE.MeshStandardMaterial;
  readonly mat: THREE.MeshStandardMaterial;
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly node: THREE.MeshStandardMaterial;
  readonly string: THREE.MeshStandardMaterial;
  readonly lontar: THREE.MeshStandardMaterial;
  readonly palm: THREE.MeshStandardMaterial;
  readonly trunk: THREE.MeshStandardMaterial;
  readonly below: THREE.MeshStandardMaterial;
  readonly above: THREE.MeshStandardMaterial;
  readonly cord: THREE.MeshStandardMaterial;
  readonly band: THREE.MeshStandardMaterial;
  readonly ghostBelow: THREE.MeshStandardMaterial;
  readonly ghostAbove: THREE.MeshStandardMaterial;
}

const std = (color: number, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export function createSasandoMats(pbr: SharedPBRPack): SasandoMats {
  return {
    ...createBadgeMats(pbr),
    sand: std(0xdcc79c, 0.95),
    mat: std(0xcfae6a, 0.9),
    bamboo: std(0xd9b66a, 0.5),
    node: std(0xa88440, 0.6),
    string: std(0xeee6d2, 0.3, { metalness: 0.6 }),
    lontar: std(0xffffff, 0.85, { map: lontarTexture(18), side: THREE.DoubleSide }),
    palm: std(0x6f8f3a, 0.8, { side: THREE.DoubleSide }),
    trunk: std(0x6b5236, 0.9),
    below: std(0xe8a33a, 0.45, { emissive: 0x6a3a08, emissiveIntensity: 0.35 }),
    above: std(0x2a9d8f, 0.45, { emissive: 0x0b4a44, emissiveIntensity: 0.35 }),
    cord: std(0xc0392b, 0.5, { emissive: 0x5a120a, emissiveIntensity: 0.4 }),
    band: std(0xf2c14e, 0.4, { transparent: true, opacity: 0.45, depthWrite: false, emissive: 0x7a4a10, emissiveIntensity: 0.4 }),
    ghostBelow: std(0xe8a33a, 0.5, { transparent: true, opacity: 0.32, depthWrite: false }),
    ghostAbove: std(0x2a9d8f, 0.5, { transparent: true, opacity: 0.32, depthWrite: false }),
  };
}

/** The tube runs from TUBE.y0 to TUBE.y1 above the yard, radius TUBE.r. */
export const TUBE = { y0: 0.12, y1: 1.62, r: 0.09 };
/** A tuning v (between 1 and 2) is a height on the tube: the bridges of all tunings of √2 meet at Y(√2). */
export const Y = (v: number) => 0.42 + (v - 1) * 0.9;
/** How many tunings are shown: f(0), …, f(5) on the left strings, k(0), …, k(5) on the right. */
export const TUNINGS = 6;
/** The string of tuning n on the left (side −1) or right (side 1): angle from the front. */
export const stringAngle = (n: number, side: -1 | 1) => side * (0.22 + n * 0.21);
export const around = (a: number, r: number, y: number) => new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a));

/** Bapa Lodo's tunings 1; 1,4; 1,41; … and Ita's 2; 1,5; 1,42; …, as numbers for placing bridges. */
export const BELOW = map(range(TUNINGS), (n) => toNum(decimalsOf(n)));
export const ABOVE = map(range(TUNINGS), (n) => toNum(term({ kind: "decimalsAbove" }, n)));

/** Ita's halving for S = {x : x² < 2} from p = 2 and q = 1: rows 0, …, 4. */
export const HALVING = bisect({ id: "", label: "", kind: "squareBelow", value: { p: 2, q: 1 }, top: { p: 2, q: 1 }, bottom: { p: 1, q: 1 }, setTex: "", lubTag: "", note: "" }, 4);

/** A round rod from a to b. */
export function rod(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) {
  const mesh = place(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), mat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return mesh;
}
