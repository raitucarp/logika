import * as THREE from "three";
import { flatMap, map, values } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { addBeach, makeBoat } from "./field-beach-props";
import { makeFlag, type FlagRig, type FlagTone } from "./field-beach-flags";
import { makeHaruna, makeIndah } from "./field-beach-figures";
import { BEACH_BOUNDS, FLAG_SPOTS, HARUNA_AT, INDAH_AT } from "./field-beach-layout";
import type { FlagSpot } from "./field-beach-layout";

/** What the stage is built from: the code painted on each of the thirteen flags, and the verdict marks. */
export interface BeachSpecification {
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
export function buildBeachScene(scene: THREE.Scene, root: THREE.Group, specification: BeachSpecification): BeachRig {
  addBeach(scene, root);
  const createFlag = (spot: FlagSpot, index: number) =>
    makeFlag(spot, index, specification.codes[index] ?? String(index + 1), specification.marks);
  const flags = map(FLAG_SPOTS, createFlag);
  const indah = makeIndah();
  indah.position.copy(INDAH_AT);
  indah.rotation.y = 0.5;
  const haruna = makeHaruna();
  haruna.position.copy(HARUNA_AT);
  haruna.rotation.y = -0.5;
  addAll(root, makeBoat(), indah, haruna, ...map(flags, "group"));
  const collectFlagTags = ({ tags }: FlagRig) => values(tags);
  const labels = flatMap(flags, collectFlagTags);
  return { flags, labels, bounds: BEACH_BOUNDS.clone(), run: -1, runAt: 0 };
}
