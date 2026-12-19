import * as THREE from "three";
import { countBy, filter, forEach, map, range, take } from "lodash-es";
import type { SharedPBRPack } from "./types";
import { createBadgeMats, type BadgeMats } from "./sculpt-badge-mats";
import { place } from "./sculpt-mirror-shelf";
import { kerawangMaterial } from "./sculpt-saman-kerawang";
import { createSamanFigureMats, makeSamanDancer, type SamanFigureMats } from "./sculpt-saman-dancer";

/** Materials of the Saman row diorama: the shared teak/rattan bundle plus the dancers' cloth and kerawang mats. */
export interface SamanMats extends BadgeMats {
  readonly figure: SamanFigureMats;
  readonly kerawang: THREE.MeshStandardMaterial[];
  readonly emptyRim: THREE.MeshStandardMaterial;
  readonly sharedRim: THREE.MeshStandardMaterial;
}

export const createSamanMats = (pbr: SharedPBRPack): SamanMats => ({
  ...createBadgeMats(pbr),
  figure: createSamanFigureMats(),
  kerawang: map(range(4), (i) => kerawangMaterial(i)),
  emptyRim: new THREE.MeshStandardMaterial({ color: 0xe6be5c, emissive: 0x8a5a10, emissiveIntensity: 0.6, roughness: 0.4 }),
  sharedRim: new THREE.MeshStandardMaterial({ color: 0xd9412f, emissive: 0x6a120c, emissiveIntensity: 0.5, roughness: 0.4 }),
});

export const MAT_W = 0.3;
export const MAT_STEP = 0.36;
const DANCER_SCALE = 0.52;

/** x of slot i in a centred row of n mats. */
export const slot = (i: number, n: number) => (i - (n - 1) / 2) * MAT_STEP;

/** A teak board (top at y = 0.05) that carries one row. */
export const makePlank = ({ teak }: SamanMats, w: number, d: number) => place(new THREE.BoxGeometry(w, 0.05, d), teak, 0, 0.025, 0);

/** A thin rim around a mat: amber for an empty mat, red for a mat with two dancers. */
function rim(mat: THREE.Material, x: number, z: number) {
  const group = new THREE.Group();
  forEach([-1, 1], (side) => {
    group.add(place(new THREE.BoxGeometry(MAT_W + 0.06, 0.02, 0.02), mat, x, 0.065, z + side * 0.13));
    group.add(place(new THREE.BoxGeometry(0.02, 0.02, 0.28), mat, x + side * (MAT_W / 2 + 0.03), 0.065, z));
  });
  return group;
}

/** One kneeling dancer, shrunk to diorama size, placed at (x, z) on a board. */
export function dancerAt(mats: SamanMats, x: number, z: number, sway = 0) {
  const d = makeSamanDancer(mats.figure);
  d.group.scale.setScalar(DANCER_SCALE);
  d.group.position.set(x, 0.065, z);
  d.torso.rotation.z = sway;
  return d.group;
}

/**
 * A row of `n` kerawang mats on a plank with dancers kneeling on them: `to[i]` is the mat of dancer i.
 * Empty mats get an amber rim, shared mats a red rim, and dancers sharing a mat lean apart;
 * in a `perfect` row they sway in alternation, as the Saman does.
 */
export function makeRow(mats: SamanMats, n: number, to: number[], isPerfect = false) {
  const { kerawang, emptyRim, sharedRim } = mats;
  const group = new THREE.Group();
  const width = n * MAT_STEP + 0.24;
  group.add(makePlank(mats, Math.max(width, 0.9), 0.62));
  const crowd = countBy(to);
  forEach(range(n), (i) => {
    group.add(place(new THREE.BoxGeometry(MAT_W, 0.012, 0.22), kerawang[i % 4], slot(i, n), 0.056, 0.05));
    const here = crowd[i] ?? 0;
    if (here !== 1) group.add(rim(here === 0 ? emptyRim : sharedRim, slot(i, n), 0.05));
  });
  forEach(to, (m, j) => {
    const k = filter(take(to, j), (x) => x === m).length;
    const share = crowd[m] ?? 1;
    const offset = (k - (share - 1) / 2) * 0.13;
    const lean = share > 1 ? -Math.sign(offset) * 0.3 : 0;
    const alternatingSway = j % 2 === 0 ? 0.22 : -0.22;
    const sway = isPerfect ? alternatingSway : lean;
    group.add(dancerAt(mats, slot(m, n) + offset, 0.04, sway));
  });
  return group;
}
