import * as THREE from "three";
import { includes, map } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeCrate } from "./crate";
import { worldOf } from "./geo";
import type { Plan } from "./plan";
import { label } from "./sprites";
import { fill } from "./text";
import type { Labels, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The shed of natural numbers, on its own wooden platform in the corner
 * below the right quay edge, outside the hall: its crates carry bare
 * numbers ("3"), not slips. A crate leaves the shed only when it is written
 * as a slip; the picked crate rides higher inside a gold ring.
 */

const DECK = "#9c7048";

interface ShedLife {
  left: number[];
  pick: number | null;
}

export function buildShed(spec: Spec, labels: Labels, plan: Plan, palette: GamePalette) {
  const { clay, gold, paper } = palette;
  const { bareText, shedSign } = labels;
  const group = new THREE.Group();
  const numbers = spec.shed ?? [];
  if (numbers.length === 0) return { group, sync: () => undefined, tick: () => undefined };
  const first = plan.shed[0];
  const { length } = plan.shed;
  const deck = makeBlock(1.3, 0.16, 1.3 * length + 0.4, { color: DECK, halftone: 0.35, hasGrid: true, gridColor: "#6d4a2a" }, 0.05);
  deck.position.copy(worldOf([first[0] + (1.3 * (length - 1)) / 2, first[1]], -0.12));
  const roofMat = makeRisoMaterial({ color: clay, halftone: 0.4 });
  const roof = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 1.3 * length + 0.4), roofMat));
  roof.position.copy(worldOf([first[0] + (1.3 * (length - 1)) / 2, first[1] - 0.7], 0.45));
  const crates = map(numbers, (number, index) => {
    const crate = makeCrate(`shed${index}`, "shed", palette, plan.k, plan.crateLabelY);
    crate.group.userData.crate = undefined;
    crate.group.userData.shed = index;
    crate.group.position.copy(worldOf(plan.shed[index]));
    crate.setText(fill(bareText, { n: number }), "plain");
    return crate;
  });
  const ring = makeMarker(gold, 0.5);
  ring.visible = false;
  const sign = label(shedSign, { color: paper, background: clay, border: palette.ink, size: 0.3 }, plan.k);
  sign.position.copy(worldOf(plan.shedSign, 0.35));
  addAll(group, deck, roof, ...map(crates, "group"), ring, sign);
  const life: ShedLife = { left: numbers.map((_, index) => index), pick: null };

  /** Which shed crates are still waiting, and which one is picked. */
  const sync = (left: number[], pick: number | null) => {
    life.left = left;
    life.pick = pick;
    ring.visible = pick !== null;
    if (pick !== null) ring.position.copy(worldOf(plan.shed[pick], 0.03));
    crates.forEach(({ isGone, leave, stay }, index) => {
      if (!includes(left, index) && !isGone()) leave();
      if (includes(left, index) && isGone()) stay();
    });
  };

  const tick = (deltaSeconds: number, elapsed: number) =>
    crates.forEach((crate, index) => {
      const lift = life.pick === index ? 0.25 : 0;
      const isDone = crate.tick(deltaSeconds, elapsed, worldOf(plan.shed[index], lift));
      crate.group.visible = !isDone;
    });

  return { group, sync, tick };
}

export type ShedView = ReturnType<typeof buildShed>;
