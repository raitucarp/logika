import * as THREE from "three";
import { filter, map, range } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { clanHue3D } from "@/components/formats/labs/pairing-alternative-clans";
import { fillPlan } from "@/components/formats/labs/pairing-alternative-math";

/** Materials of the Kuantan riverside: the teak bundle plus river water, grass, hull paint, skin, cloth and the clan colours. */
export interface JalurMaterials extends BadgeMaterials {
  readonly water: THREE.MeshStandardMaterial;
  readonly grass: THREE.MeshStandardMaterial;
  readonly mud: THREE.MeshStandardMaterial;
  readonly hull: THREE.MeshStandardMaterial;
  readonly rim: THREE.MeshStandardMaterial;
  readonly skin: THREE.MeshStandardMaterial;
  readonly hair: THREE.MeshStandardMaterial;
  readonly cloth: THREE.MeshStandardMaterial;
  readonly coral: THREE.MeshStandardMaterial;
  readonly paper: THREE.MeshStandardMaterial;
  /** One shirt-and-hat colour per clan (Okabe–Ito, colour-blind safe). */
  readonly clans: THREE.MeshStandardMaterial[];
}

/** The canoe: sixteen seats this far apart, this wide and deep; the posts Ujang plants to test j. */
export const SEATS = 16;
export const GAP = 0.22;
export const BEAM = 0.26;
export const HULL_DEPTH = 0.11;
export const HULL_LENGTH = (SEATS + 3) * GAP;
export const POSTS = 18;
export const POST_GAP = 0.25;
/** Rowers are the lab's figures at this scale. */
export const FIGURE = 0.7;

/** x of seat s along the hull (seat 1 at the bow, on the left). */
export const seatX = (seat: number) => (seat - (SEATS + 1) / 2) * GAP;
/** x of test post k (k = 1 … POSTS). */
export const postX = (postNumber: number) => (postNumber - (POSTS + 1) / 2) * POST_GAP;

/** Seats of each clan among seats 1 … 16, in the order Atuk Umar fills them: clan 0 → 1, 3, …, 15; clan 1 → 2, 6, 10, 14; … */
export const clanSeatsOf = (clanIndex: number) => map(filter(fillPlan(SEATS), { first: clanIndex }), "seat");

const standard = (color: number, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

const createClan = (index: number) => standard(clanHue3D(index), 0.55);

export const createJalurMaterials = (surface: SharedSurfacePack): JalurMaterials => ({
  ...createBadgeMaterials(surface),
  water: standard(0x6e6a3c, 0.2, { metalness: 0.15 }),
  grass: standard(0x5f7a3a, 0.95),
  mud: standard(0x7a6440, 0.9),
  hull: standard(0x5a3520, 0.6),
  rim: standard(0xc0392b, 0.5),
  skin: standard(0xb5835a, 0.7),
  hair: standard(0x1d1a18, 0.8),
  cloth: standard(0x2b2b33, 0.8),
  paper: standard(0xf1e3c4, 0.9),
  coral: standard(0xf06449, 0.5, { emissive: 0x7a2412, emissiveIntensity: 0.35 }),
  clans: map(range(6), createClan),
});
