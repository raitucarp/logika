import * as THREE from "three";
import { flatMap, get, map } from "lodash-es";
import type { PartRegistrar, SharedPBRPack } from "./types";
import { createTerraceMats, type TerraceMats } from "./sculpt-terrace-mats";
import { makeChainStairs, makeRingedStones } from "./sculpt-terrace-stones";
import { makeBranchTerrace, makeOneWayGate, makeSingleStair, makeSummitStupa } from "./sculpt-terrace-paths";
import { place } from "./sculpt-mirror-shelf";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "stepped-terrace";
const DECK_TOP = -0.61;
/** Square tiers of the punden berundak: half-width and height of each, from the ground up. */
const TIERS = [
  { half: 2.6, h: 0.34 },
  { half: 1.05, h: 0.26 },
  { half: 0.75, h: 0.26 },
];
const SUMMIT_TOP = DECK_TOP + TIERS[1].h + TIERS[2].h;

/** Labels live in `copy/assembly3d.json` under `parts["stepped-terrace"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0, base = DECK_TOP) => new THREE.Vector3(x, base + lift, z);

/** The sanctuary itself: three square andesite tiers, mossy lips, and a stairway up the front. */
function buildSanctuary(root: THREE.Group, mats: TerraceMats) {
  const { darkAndesite, andesite, moss } = mats;
  const bottoms = [DECK_TOP - TIERS[0].h, DECK_TOP, DECK_TOP + TIERS[1].h];
  root.add(
    ...flatMap(TIERS, ({ half, h }, i) => {
      const tier = place(new THREE.BoxGeometry(half * 2, h, half * 2), i === 0 ? darkAndesite : andesite, 0, bottoms[i] + h / 2, 0);
      const lip = place(new THREE.BoxGeometry(half * 2 + 0.04, 0.03, half * 2 + 0.04), moss, 0, bottoms[i] + h + 0.005, 0);
      lip.scale.y = 0.6;
      return i === 0 ? [tier] : [tier, lip];
    })
  );
  const stepGeo = new THREE.BoxGeometry(0.42, 0.065, 0.12);
  root.add(
    ...map([0, 1, 2, 3, 4, 5, 6, 7], (k) =>
      place(stepGeo, darkAndesite, 0, DECK_TOP + 0.0325 + k * 0.065, TIERS[1].half + 0.42 - k * 0.1)
    )
  );
}

/**
 * "Tangga Candi Berundak": a stepped sanctuary where relations become climbs. Steps: stupas with rings
 * (reflexive) → stair with a golden shortcut (transitive) → one-way gate (anti-symmetric) → branching
 * terrace (partial order) → single staircase (linear order) → summit stupa shedding its rings (strict order).
 */
export function buildSteppedTerraceDiorama(root: THREE.Group, pbr: SharedPBRPack, registerPart: PartRegistrar) {
  const mats = createTerraceMats(pbr);
  buildSanctuary(root, mats);

  const rings = makeRingedStones(mats);
  rings.rotation.y = 0.45;
  registerPart(1, labelFor(1), rings, at(-1.8, -1.35), at(-2.5, -2.0, 1.0), 0.75);

  const chain = makeChainStairs(mats);
  chain.rotation.y = -0.45;
  registerPart(2, labelFor(2), chain, at(1.8, -1.35), at(2.5, -2.0, 1.0), 0.75);

  const gate = makeOneWayGate(mats);
  gate.rotation.y = Math.PI / 2;
  registerPart(3, labelFor(3), gate, at(-1.85, 0.75), at(-2.7, 1.2, 0.9), 0.75);

  registerPart(4, labelFor(4), makeBranchTerrace(mats), at(1.8, 0.85), at(2.7, 1.4, 0.9), 0.75);

  const stair = makeSingleStair(mats);
  registerPart(5, labelFor(5), stair, at(-0.95, 1.95), at(-1.4, 2.8, 0.9), 0.7);

  registerPart(6, labelFor(6), makeSummitStupa(mats), at(0, 0, 0, SUMMIT_TOP), at(0, 0, 1.5, SUMMIT_TOP), 0.7);
}
