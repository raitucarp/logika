import * as THREE from "three";
import { get, map, times } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { createBanyanMats, leafClump, limb, type BanyanMats } from "./sculpt-banyan-mats";
import { makeAncestorTrunk, makeRootKnot, makeThreeSuccessors } from "./sculpt-banyan-roots";
import { makeBinaryCrown, makeBranchRibbon, makeOneParent } from "./sculpt-banyan-crown";
import { place } from "./sculpt-mirror-shelf";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "banyan-lineage";
const DECK_TOP = -0.61;

/** Labels live in `copy/assembly3d.json` under `parts["banyan-lineage"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

/** The village green: an earthen disc ringed with river stones, a grass lawn on top. */
function buildGreen(root: THREE.Group, mats: BanyanMats) {
  const { soil, grass, stone } = mats;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.8, 0.34, 48), [soil, grass, soil]);
  plinth.position.y = DECK_TOP - 0.17;
  plinth.castShadow = plinth.receiveShadow = true;
  root.add(plinth);
  const stoneGeo = new THREE.DodecahedronGeometry(0.09, 0);
  root.add(
    ...times(18, (i) => {
      const angle = (i / 18) * Math.PI * 2;
      const s = place(stoneGeo, stone, Math.cos(angle) * 2.62, DECK_TOP + 0.02, Math.sin(angle) * 2.62);
      s.rotation.set(i, i * 0.7, 0);
      return s;
    })
  );
}

/** The old banyan at the back of the green: a fluted trunk, a low crown and a curtain of aerial roots. */
function buildGreatBanyan(root: THREE.Group, mats: BanyanMats) {
  const { bark, paleBark } = mats;
  const foot = at(0, -0.15);
  const top = at(0, -0.15, 1.35);
  root.add(...times(5, (i) => {
    const angle = (i / 5) * Math.PI * 2;
    return limb(foot.clone().add(new THREE.Vector3(Math.cos(angle) * 0.12, 0, Math.sin(angle) * 0.12)), top.clone().add(new THREE.Vector3(Math.cos(angle) * 0.05, 0, Math.sin(angle) * 0.05)), 0.13, 0.07, bark);
  }));
  const arms = map([0.2, 2.3, 4.3], (a) => new THREE.Vector3(Math.cos(a) * 0.75, top.y + 0.25, -0.15 + Math.sin(a) * 0.55));
  root.add(...map(arms, (p) => limb(top, p, 0.08, 0.04, bark)));
  root.add(...map([...arms, top.clone().add(new THREE.Vector3(0, 0.4, 0))], (p) => leafClump(p, 0.36, mats)));
  root.add(
    ...times(12, (i) => {
      const angle = (i / 12) * Math.PI * 2;
      const r = 0.45 + (i % 3) * 0.1;
      const x = Math.cos(angle) * r;
      const z = -0.15 + Math.sin(angle) * r * 0.75;
      return limb(new THREE.Vector3(x, top.y + 0.15, z), new THREE.Vector3(x, DECK_TOP + (i % 2 ? 0.0 : 0.35), z), 0.012, 0.008, paleBark);
    })
  );
}

/**
 * "Beringin Silsilah": a village banyan where descent lines are traced. Steps: the one root knot (least
 * element) → a trunk whose knots below the top form a chain → a knot with three children (successors) →
 * a knot with one parent and a blocked rival root (at most one predecessor) → a golden ribbon along a
 * branch, lanterns at the tips (maximal chains) → the endless binary crown (Kőnig's lemma).
 */
export function buildBanyanLineageDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createBanyanMats(pbr);
  buildGreen(root, mats);
  buildGreatBanyan(root, mats);

  registerPart(1, labelFor(1), makeRootKnot(mats), at(-1.85, -1.0), at(-2.5, -1.6, 1.0), 0.55);

  const trunk = makeAncestorTrunk(mats);
  trunk.rotation.y = -0.4;
  registerPart(2, labelFor(2), trunk, at(1.85, -1.0), at(2.5, -1.6, 1.0), 0.55);

  const fork = makeThreeSuccessors(mats);
  fork.rotation.y = 0.35;
  registerPart(3, labelFor(3), fork, at(-1.95, 0.85), at(-2.7, 1.3, 0.9), 0.55);

  const parent = makeOneParent(mats);
  parent.rotation.y = -0.35;
  registerPart(4, labelFor(4), parent, at(1.95, 0.85), at(2.7, 1.3, 0.9), 0.55);

  registerPart(5, labelFor(5), makeBranchRibbon(mats), at(-0.85, 1.9), at(-1.2, 2.7, 0.9), 0.55);

  registerPart(6, labelFor(6), makeBinaryCrown(mats), at(0.85, 1.9), at(1.2, 2.7, 0.9), 0.55);
}
