import * as THREE from "three";
import { flatMap, map, values } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { addBeach, makeBoat } from "./fld-beach-props";
import { makeFlag, type FlagRig, type FlagTone } from "./fld-beach-flags";
import { makeHaruna, makeIndah } from "./fld-beach-figures";
import { BEACH_BOUNDS, FLAG_SPOTS, HARUNA_AT, INDAH_AT } from "./fld-beach-layout";

/** What the stage is built from: the code painted on each of the thirteen flags, and the verdict marks. */
export interface BeachSpec {
  readonly codes: string[];
  readonly marks: Record<FlagTone, string>;
}

export interface BeachRig {
  readonly flags: FlagRig[];
  /** Every tag of every tone (shown or not), so the fit never jumps when a verdict changes a tag's width. */
  readonly labels: THREE.Sprite[];
  readonly bounds: THREE.Box3;
  /** The inspection the flags are rising for, and when (scene time) it began. */
  run: number;
  runAt: number;
}

/**
 * Builds the beach of Majene: sand, sea and palms, Pua' Ramli's sandeq on its trestles, the row of thirteen flags in
 * front of it (eight ring checks, two order checks, the inverse check), Indah at the row's left end with her
 * checklist and Haruna at its right end.
 */
export function buildBeachScene(scene: THREE.Scene, root: THREE.Group, spec: BeachSpec): BeachRig {
  addBeach(scene, root);
  const flags = map(FLAG_SPOTS, (spot, i) => makeFlag(spot, i, spec.codes[i] ?? String(i + 1), spec.marks));
  const indah = makeIndah();
  indah.position.copy(INDAH_AT);
  indah.rotation.y = 0.5;
  const haruna = makeHaruna();
  haruna.position.copy(HARUNA_AT);
  haruna.rotation.y = -0.5;
  addAll(root, makeBoat(), indah, haruna, ...map(flags, "group"));
  const labels = flatMap(flags, ({ tags }) => values(tags));
  return { flags, labels, bounds: BEACH_BOUNDS.clone(), run: -1, runAt: 0 };
}
