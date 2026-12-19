import * as THREE from "three";
import { forEach, includes, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { card } from "./sculpt-begibung-mats";
import { rod } from "./sculpt-sandeq-hull";
import { scaled } from "./sculpt-sandeq-beach";
import type { SandeqMats } from "./sculpt-sandeq-mats";
import { SQRT_LADDER_TEXT } from "./sculpt-sandeq-example";
import { makeIndah } from "@/components/formats/labs/fld-beach-figures";
import { LAW_ORDER } from "@/components/formats/labs/fld-laws";
import { SYSTEMS } from "@/components/formats/labs/fld-systems";
import { inspectAll } from "@/components/formats/labs/fld-verdict";
import { DECK_Y, FLAG_SPOTS, INDAH_AT, MAST_TOP, MAST_X } from "@/components/formats/labs/fld-beach-layout";

/** The ladder hangs in front of the mast; its rungs climb from just above the deck. */
const LADDER_Z = 0.1;
const RUNG_Y = (k: number) => DECK_Y + 0.16 + k * 0.22;
/** A flag's cloth: as wide as fits short of the next pole, so its number reads on a phone. */
const CLOTH = { w: 0.44, h: 0.34 };
/** A rung's tag, hung left and right of the ladder by turns so each can be taller than the rung spacing. */
const RUNG_TAG = { w: 0.48, h: 0.3, off: 0.42 };

/**
 * Step 5 · Indah's thirteen flags in a row in front of the boat, numbered as on her list (1–8 the ring checks,
 * 9–11 the total order and its two laws, 12 the inverse, 13 completeness), raised for ℚ as the checks come out:
 * green to 12 (an ordered field), red at 13 (the fractions below √2 have no least upper bound in ℚ). Indah stands
 * at the row's end with her checklist.
 */
export function makeFlagRow(mats: SandeqMats) {
  const { bamboo, gold } = mats;
  const checks = inspectAll(SYSTEMS.rat);
  const flags = map(FLAG_SPOTS, (spot, i) => {
    const isFailed = includes(["fail", "none"], checks[LAW_ORDER[i]].status);
    const group = new THREE.Group();
    group.position.set(spot.x, 0, spot.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, spot.pole, 8), bamboo);
    pole.position.y = spot.pole / 2;
    const cloth = card(String(i + 1), isFailed ? "#c8392b" : "#2f8a4e", "#ffffff", CLOTH.w, CLOTH.h);
    cloth.position.set(0.03 + CLOTH.w / 2, spot.pole - CLOTH.h / 2 - 0.02, 0);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), gold);
    finial.position.y = spot.pole + 0.02;
    return addAll(group, pole, cloth, finial);
  });
  const indah = makeIndah();
  indah.position.copy(INDAH_AT);
  indah.rotation.y = 0.5;
  return scaled(...flags, indah);
}

/**
 * Step 6 · a rope ladder hung in front of the mast, each rung a member of the cut for √2, tagged 1, 4/3, 7/5,
 * 24/17, 41/29, 140/99: every rung has a higher one above it, q = (2p + 2)/(p + 2); above the last rung a gold
 * ring marks √2, which is not a fraction and is never reached by a rung.
 */
export function makeSqrtLadder(mats: SandeqMats) {
  const { rope, bamboo, gold } = mats;
  const group = new THREE.Group();
  const top = RUNG_Y(SQRT_LADDER_TEXT.length - 1) + 0.18;
  forEach([-1, 1], (side) => group.add(rod(new THREE.Vector3(MAST_X + side * 0.13, DECK_Y + 0.02, LADDER_Z), new THREE.Vector3(MAST_X + side * 0.05, top, LADDER_Z), 0.008, rope)));
  forEach(SQRT_LADDER_TEXT, (text, k) => {
    const y = RUNG_Y(k);
    const half = 0.13 - (0.08 * (y - DECK_Y)) / (top - DECK_Y);
    group.add(rod(new THREE.Vector3(MAST_X - half, y, LADDER_Z), new THREE.Vector3(MAST_X + half, y, LADDER_Z), 0.012, bamboo));
    const tag = card(text, "#f6ecd2", "#2a1a10", RUNG_TAG.w, RUNG_TAG.h);
    tag.position.set(MAST_X + (k % 2 === 0 ? RUNG_TAG.off : -RUNG_TAG.off), y, LADDER_Z);
    group.add(tag);
  });
  const ringY = Math.min(MAST_TOP - 0.06, top + 0.12);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 24), gold);
  ring.position.set(MAST_X, ringY, LADDER_Z);
  const mark = card("√2", "#e6be5c", "#2a1a10", 0.4, 0.24);
  mark.position.set(MAST_X + RUNG_TAG.off, ringY, LADDER_Z);
  return scaled(addAll(group, ring, mark));
}
