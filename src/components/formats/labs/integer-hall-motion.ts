import { forEach, min } from "lodash-es";
import type { IntegerSlip } from "@/data/schema/integers-lab";
import { fill } from "./inverse-math-text";
import { pairText } from "./integer-math";
import { BOX_CAP } from "./integer-hall-layout";
import type { HallBoxRig, HallRig } from "./integer-hall-scene-types";
import { retag } from "./integer-hall-tag";
import type * as THREE from "three";

export interface HallView {
  /** The slip lying on the table. */
  readonly current: IntegerSlip;
  /** How many slips each box holds, from balance −max (index 0) to max. */
  readonly counts: number[];
  /** The clicked box's balance, lit like a hovered one. */
  readonly picked: number | null;
}

/** Seconds a slip takes to fly from the table into its box, and how it eases in and out. */
const FLY = 1.1;
const ease = (progress: number) => progress * progress * (3 - 2 * progress);
/** How fast crates grow or shrink to the new slip's numbers (share of the gap per frame). */
const GROW = 0.18;
/** How much a hovered (or clicked) box's tag grows. */
export const HOVER_GROW = 1.2;

/** A box shows `count` cards: newly filed cards start their flight from the table; removed cards hide. */
function stepBox(boxRig: HallBoxRig, count: number, deltaTime: number) {
  const shown = min([count, BOX_CAP]) ?? 0;
  const flyCard = (card: THREE.Group, index: number) => {
    if (index >= shown) {
      card.visible = false;
      boxRig.progress[index] = 1;
      return;
    }
    if (index >= boxRig.shown) boxRig.progress[index] = 0;
    boxRig.progress[index] = Math.min(1, boxRig.progress[index] + deltaTime / FLY);
    card.visible = true;
    card.position.copy(boxRig.curves[index].getPoint(ease(boxRig.progress[index])));
    card.rotation.y = (1 - boxRig.progress[index]) * 3 + ((index % 3) - 1) * 0.12;
  };
  forEach(boxRig.cards, flyCard);
  boxRig.shown = shown;
}

/**
 * One frame of the hall: each crate stack grows or shrinks to the slip on the table, the tags follow its
 * numbers, a new slip pops onto the table, filed slips fly into their boxes, and the box under the pointer glows.
 */
export function stepHall(rig: HallRig | null, view: HallView, hover: number | null, elapsed: number) {
  if (!rig) return;
  const deltaTime = Math.min(0.05, Math.max(0, elapsed - rig.last));
  rig.last = elapsed;
  const { current } = view;

  const grow = (list: typeof rig.crates.in, crateCount: number) => {
    const growCrate = (crate: THREE.Group, index: number) => {
      const goal = index < crateCount ? 1 : 0.001;
      crate.scale.setScalar(crate.scale.x + (goal - crate.scale.x) * GROW);
      crate.visible = crate.scale.x > 0.01;
    };
    return forEach(list, growCrate);
  };
  grow(rig.crates.in, current.masuk);
  grow(rig.crates.out, current.keluar);
  retag(rig.tags.in, fill(rig.words.stageIn, { n: current.masuk }));
  retag(rig.tags.out, fill(rig.words.stageOut, { n: current.keluar }));
  retag(rig.tags.slip, pairText(current));

  const key = `${current.masuk}:${current.keluar}:${view.counts.join(",")}`;
  if (key !== rig.slipKey) rig.slipPop = rig.slipKey === "" ? 1 : 0;
  rig.slipKey = key;
  rig.slipPop = Math.min(1, rig.slipPop + deltaTime / 0.5);
  rig.slip.scale.setScalar(Math.max(0.001, ease(rig.slipPop)));
  const animateBox = (box: HallBoxRig, index: number) => {
    stepBox(box, view.counts[index] ?? 0, deltaTime);
    const isLit = box.balance === hover || box.balance === view.picked;
    box.band.emissiveIntensity += ((isLit ? 0.9 : 0) - box.band.emissiveIntensity) * 0.2;
  };

  forEach(rig.boxes, animateBox);
}
