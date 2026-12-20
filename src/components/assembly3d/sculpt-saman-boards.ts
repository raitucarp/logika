import * as THREE from "three";
import { countBy, filter, forEach, map, range, take } from "lodash-es";
import type { SharedSurfacePack } from "./types";
import { createBadgeMaterials, type BadgeMaterials } from "./sculpt-badge-materials";
import { place } from "./sculpt-mirror-shelf";
import { kerawangMaterial } from "./sculpt-saman-kerawang";
import { createSamanFigureMaterials, makeSamanDancer, type SamanFigureMaterials } from "./sculpt-saman-dancer";

/** Materials of the Saman row diorama: the shared teak/rattan bundle plus the dancers' cloth and kerawang mats. */
export interface SamanMaterials extends BadgeMaterials {
  readonly figure: SamanFigureMaterials;
  readonly kerawang: THREE.MeshStandardMaterial[];
  readonly emptyRim: THREE.MeshStandardMaterial;
  readonly sharedRim: THREE.MeshStandardMaterial;
}

const createKerawangMaterial = (index: number) => kerawangMaterial(index);

export const createSamanMaterials = (surface: SharedSurfacePack): SamanMaterials => ({
  ...createBadgeMaterials(surface),
  figure: createSamanFigureMaterials(),
  kerawang: map(range(4), createKerawangMaterial),
  emptyRim: new THREE.MeshStandardMaterial({
    color: 0xe6be5c,
    emissive: 0x8a5a10,
    emissiveIntensity: 0.6,
    roughness: 0.4,
  }),
  sharedRim: new THREE.MeshStandardMaterial({
    color: 0xd9412f,
    emissive: 0x6a120c,
    emissiveIntensity: 0.5,
    roughness: 0.4,
  }),
});

export const MATERIAL_WIDTH = 0.3;
export const MATERIAL_STEP = 0.36;
const DANCER_SCALE = 0.52;

/** x of slot i in a centred row of n mats. */
export const slot = (index: number, slotCount: number) => (index - (slotCount - 1) / 2) * MATERIAL_STEP;

/** A teak board (top at y = 0.05) that carries one row. */
export const makePlank = ({ teak }: SamanMaterials, width: number, depth: number) =>
  place(new THREE.BoxGeometry(width, 0.05, depth), teak, 0, 0.025, 0);

/** A thin rim around a mat: amber for an empty mat, red for a mat with two dancers. */
function rim(material: THREE.Material, x: number, z: number) {
  const group = new THREE.Group();
  const placeRimEdges = (side: number) => {
    group.add(place(new THREE.BoxGeometry(MATERIAL_WIDTH + 0.06, 0.02, 0.02), material, x, 0.065, z + side * 0.13));
    group.add(
      place(new THREE.BoxGeometry(0.02, 0.02, 0.28), material, x + side * (MATERIAL_WIDTH / 2 + 0.03), 0.065, z)
    );
  };
  forEach([-1, 1], placeRimEdges);
  return group;
}

/** One kneeling dancer, shrunk to diorama size, placed at (x, z) on a board. */
export function dancerAt(materials: SamanMaterials, x: number, z: number, sway = 0) {
  const dancer = makeSamanDancer(materials.figure);
  dancer.group.scale.setScalar(DANCER_SCALE);
  dancer.group.position.set(x, 0.065, z);
  dancer.torso.rotation.z = sway;
  return dancer.group;
}

/**
 * A row of `n` kerawang mats on a plank with dancers kneeling on them: `to[i]` is the mat of dancer i.
 * Empty mats get an amber rim, shared mats a red rim, and dancers sharing a mat lean apart;
 * in a `perfect` row they sway in alternation, as the Saman does.
 */
export function makeRow(materials: SamanMaterials, slotCount: number, to: number[], isPerfect = false) {
  const { kerawang, emptyRim, sharedRim } = materials;
  const group = new THREE.Group();
  const width = slotCount * MATERIAL_STEP + 0.24;
  group.add(makePlank(materials, Math.max(width, 0.9), 0.62));
  const crowd = countBy(to);
  const placeKerawangSlot = (index: number) => {
    group.add(
      place(
        new THREE.BoxGeometry(MATERIAL_WIDTH, 0.012, 0.22),
        kerawang[index % 4],
        slot(index, slotCount),
        0.056,
        0.05
      )
    );
    const here = crowd[index] ?? 0;
    if (here !== 1) group.add(rim(here === 0 ? emptyRim : sharedRim, slot(index, slotCount), 0.05));
  };
  forEach(range(slotCount), placeKerawangSlot);
  const placeKneelingDancer = (slotIndex: number, index: number) => {
    const isOnSameSlot = (x: number) => x === slotIndex;
    const sharingRank = filter(take(to, index), isOnSameSlot).length;
    const share = crowd[slotIndex] ?? 1;
    const offset = (sharingRank - (share - 1) / 2) * 0.13;
    const lean = share > 1 ? -Math.sign(offset) * 0.3 : 0;
    const alternatingSway = index % 2 === 0 ? 0.22 : -0.22;
    const sway = isPerfect ? alternatingSway : lean;
    group.add(dancerAt(materials, slot(slotIndex, slotCount) + offset, 0.04, sway));
  };
  forEach(to, placeKneelingDancer);
  return group;
}
