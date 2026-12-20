import * as THREE from "three";
import { map, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";
import { lontarTexture } from "@/components/formats/labs/cauchy-sasando-texture";
import { decimalsOf, term } from "@/components/formats/labs/cauchy-sequence";
import { bisect } from "@/components/formats/labs/cauchy-bisect";
import { toNumber } from "@/components/formats/labs/cauchy-rational";

/** Materials of Bapa Lodo's yard on Rote: the teak bundle plus bamboo, strings, lontar leaf and the tuning colours. */
export interface SasandoMaterials extends BadgeMaterials {
  readonly sand: THREE.MeshStandardMaterial;
  readonly lontarWeave: THREE.MeshStandardMaterial;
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

const standard = (color: number, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export function createSasandoMaterials(surface: SharedSurfacePack): SasandoMaterials {
  return {
    ...createBadgeMaterials(surface),
    sand: standard(0xdcc79c, 0.95),
    lontarWeave: standard(0xcfae6a, 0.9),
    bamboo: standard(0xd9b66a, 0.5),
    node: standard(0xa88440, 0.6),
    string: standard(0xeee6d2, 0.3, { metalness: 0.6 }),
    lontar: standard(0xffffff, 0.85, { map: lontarTexture(18), side: THREE.DoubleSide }),
    palm: standard(0x6f8f3a, 0.8, { side: THREE.DoubleSide }),
    trunk: standard(0x6b5236, 0.9),
    below: standard(0xe8a33a, 0.45, { emissive: 0x6a3a08, emissiveIntensity: 0.35 }),
    above: standard(0x2a9d8f, 0.45, { emissive: 0x0b4a44, emissiveIntensity: 0.35 }),
    cord: standard(0xc0392b, 0.5, { emissive: 0x5a120a, emissiveIntensity: 0.4 }),
    band: standard(0xf2c14e, 0.4, {
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      emissive: 0x7a4a10,
      emissiveIntensity: 0.4,
    }),
    ghostBelow: standard(0xe8a33a, 0.5, { transparent: true, opacity: 0.32, depthWrite: false }),
    ghostAbove: standard(0x2a9d8f, 0.5, { transparent: true, opacity: 0.32, depthWrite: false }),
  };
}

/** The tube runs from TUBE.y0 to TUBE.y1 above the yard, radius TUBE.r. */
export const TUBE = { y0: 0.12, y1: 1.62, radius: 0.09 };
/** A tuning v (between 1 and 2) is a height on the tube: the bridges of all tunings of √2 meet at Y(√2). */
export const Y = (tuning: number) => 0.42 + (tuning - 1) * 0.9;
/** How many tunings are shown: f(0), …, f(5) on the left strings, k(0), …, k(5) on the right. */
export const TUNINGS = 6;
type Side = -1 | 1;

/** The string of tuning n on the left (side −1) or right (side 1): angle from the front. */
export const stringAngle = (tuningIndex: number, side: Side) => side * (0.22 + tuningIndex * 0.21);
export const around = (angle: number, radius: number, y: number) =>
  new THREE.Vector3(radius * Math.sin(angle), y, radius * Math.cos(angle));

const measureDecimalsBelow = (tuningIndex: number) => toNumber(decimalsOf(tuningIndex));

/** Bapa Lodo's tunings 1; 1,4; 1,41; … and Ita's 2; 1,5; 1,42; …, as numbers for placing bridges. */
export const BELOW = map(range(TUNINGS), measureDecimalsBelow);

const measureDecimalsAbove = (tuningIndex: number) => toNumber(term({ kind: "decimalsAbove" }, tuningIndex));
export const ABOVE = map(range(TUNINGS), measureDecimalsAbove);

/** Ita's halving for S = {x : x² < 2} from p = 2 and q = 1: rows 0, …, 4. */
export const HALVING = bisect(
  {
    id: "",
    label: "",
    kind: "squareBelow",
    value: { numerator: 2, denominator: 1 },
    top: { numerator: 2, denominator: 1 },
    bottom: { numerator: 1, denominator: 1 },
    setTex: "",
    leastUpperBoundTag: "",
    note: "",
  },
  4
);

/** A round rod from a to b. */
export function rod(firstVector: THREE.Vector3, secondVector: THREE.Vector3, radius: number, material: THREE.Material) {
  const mesh = place(
    new THREE.CylinderGeometry(radius, radius, firstVector.distanceTo(secondVector), 8),
    material,
    (firstVector.x + secondVector.x) / 2,
    (firstVector.y + secondVector.y) / 2,
    (firstVector.z + secondVector.z) / 2
  );
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), secondVector.clone().sub(firstVector).normalize());
  return mesh;
}
