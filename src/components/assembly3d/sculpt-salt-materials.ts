import * as THREE from "three";
import { map, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { triangle, zigPan } from "@/components/formats/labs/zig-math";
import { labelHeight, makeScreenLabel, sizeLabel } from "@/components/formats/labs/zig-three-fit";

/** Materials of the Kalianget salt pans: the badge-market bundle plus earth, brine, salt, sea, bamboo, ropes and sacks. */
export interface SaltMaterials extends BadgeMaterials {
  readonly earth: THREE.MeshStandardMaterial;
  readonly brine: THREE.MeshStandardMaterial;
  readonly salt: THREE.MeshStandardMaterial;
  readonly sea: THREE.MeshStandardMaterial;
  readonly bamboo: THREE.MeshStandardMaterial;
  readonly sail: THREE.MeshStandardMaterial;
  /** Mas Hasan's rope (row by row) and Pak Rasyid's zig-zag cord. */
  readonly ropeRed: THREE.MeshStandardMaterial;
  readonly ropeGold: THREE.MeshStandardMaterial;
  readonly sack: THREE.MeshStandardMaterial;
}

/** Pans per side of the field shown (rows n = 0 … 4, columns m = 0 … 4: the five diagonals of the array). */
export const SIDE = 5;
export const PITCH = 0.4;
export const PAN = 0.32;
/** Top of the dikes, relative to the field's own origin. */
export const DIKE_HEIGHT = 0.08;

/** Centre of pan ⟨n, m⟩ in the field's own frame: row 0 in front, rows running away from the viewer, column m to the right. */
export const panAt = (row: number, column: number) =>
  new THREE.Vector3((column - (SIDE - 1) / 2) * PITCH, DIKE_HEIGHT * 0.4, ((SIDE - 1) / 2 - row) * PITCH);

/** The pans of the first five diagonals, in the order the zig-zag rake reaches them (tally numbers 0 … 14). */
export const ZIG_ORDER = map(range(triangle(SIDE)), zigPan);

const standard = (color: number, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export const createSaltMaterials = (surface: SharedSurfacePack): SaltMaterials => ({
  ...createBadgeMaterials(surface),
  earth: standard(0x8a6f55, 0.95),
  brine: standard(0x8fbcc4, 0.1, { metalness: 0.1 }),
  salt: standard(0xf7f5ef, 0.85, { flatShading: true }),
  sea: standard(0x1d5f7a, 0.3, { metalness: 0.15 }),
  bamboo: standard(0xc9a35d, 0.6),
  sail: standard(0xf1e7d0, 0.8, { side: THREE.DoubleSide }),
  ropeRed: standard(0xc0392b, 0.5, { emissive: 0x5a120a, emissiveIntensity: 0.25 }),
  ropeGold: standard(0xe6be5c, 0.35, { metalness: 0.4, emissive: 0x6b4a10, emissiveIntensity: 0.3 }),
  sack: standard(0xe9dfc8, 0.9),
});

/** The whole diorama is built at this scale, so that it stays inside the stage's view while it turns (radius ≈ 1.7). */
export const DIORAMA_SCALE = 0.58;

/** The rakit stage's camera (vertical fov, canvas height in CSS px); in-scene tags are sized for it. */
const STAGE_FIELD_OF_VIEW = 34;
const STAGE_HEIGHT = 420;
const TAG_PIXELS = 14;

/** A number or pair tag that always faces the viewer, its glyphs 14 CSS px tall on the stage whatever the distance. */
export function screenTag(text: string, background: string, foreground = "#ffffff") {
  const tag = makeScreenLabel(text, background, foreground, false);
  sizeLabel(tag, labelHeight(STAGE_FIELD_OF_VIEW, STAGE_HEIGHT, TAG_PIXELS) / DIORAMA_SCALE);
  return tag;
}

/** A bamboo stake with a small blank board on top; its number is a screen tag just above the board. */
export function signStake(materials: SaltMaterials, text: string, height: number, ground: string, background: string) {
  const group = new THREE.Group();
  const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, height, 8), materials.bamboo);
  stake.position.y = height / 2;
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.1, 0.012),
    new THREE.MeshStandardMaterial({ color: ground, roughness: 0.8 })
  );
  face.position.y = height + 0.05;
  const tag = screenTag(text, background);
  tag.position.y = height + 0.26;
  group.add(stake, face, tag);
  return group;
}
