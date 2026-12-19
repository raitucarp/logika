import { forEach, min } from "lodash-es";
import type { IntSlip } from "@/data/schema/integers-lab";
import { fill } from "./inv-math";
import { pairText } from "./int-math";
import { BOX_CAP } from "./int-hall-layout";
import type { HallBoxRig, HallRig } from "./int-hall-scene";
import { retag } from "./int-hall-tag";

export interface HallView {
  /** The slip lying on the table. */
  readonly current: IntSlip;
  /** How many slips each box holds, from balance −max (index 0) to max. */
  readonly counts: number[];
  /** The clicked box's balance, lit like a hovered one. */
  readonly picked: number | null;
}

/** Seconds a slip takes to fly from the table into its box, and how it eases in and out. */
const FLY = 1.1;
const ease = (t: number) => t * t * (3 - 2 * t);
/** How fast crates grow or shrink to the new slip's numbers (share of the gap per frame). */
const GROW = 0.18;
/** How much a hovered (or clicked) box's tag grows. */
export const HOVER_GROW = 1.2;

/** A box shows `count` cards: newly filed cards start their flight from the table; removed cards hide. */
function stepBox(b: HallBoxRig, count: number, dt: number) {
  const shown = min([count, BOX_CAP]) ?? 0;
  forEach(b.cards, (card, i) => {
    if (i >= shown) {
      card.visible = false;
      b.p[i] = 1;
      return;
    }
    if (i >= b.shown) b.p[i] = 0;
    b.p[i] = Math.min(1, b.p[i] + dt / FLY);
    card.visible = true;
    card.position.copy(b.curves[i].getPoint(ease(b.p[i])));
    card.rotation.y = (1 - b.p[i]) * 3 + ((i % 3) - 1) * 0.12;
  });
  b.shown = shown;
}

/**
 * One frame of the hall: each crate stack grows or shrinks to the slip on the table, the tags follow its
 * numbers, a new slip pops onto the table, filed slips fly into their boxes, and the box under the pointer glows.
 */
export function stepHall(rig: HallRig | null, view: HallView, hover: number | null, elapsed: number) {
  if (!rig) return;
  const dt = Math.min(0.05, Math.max(0, elapsed - rig.last));
  rig.last = elapsed;
  const { current } = view;

  const grow = (list: typeof rig.crates.in, n: number) =>
    forEach(list, (crate, i) => {
      const goal = i < n ? 1 : 0.001;
      crate.scale.setScalar(crate.scale.x + (goal - crate.scale.x) * GROW);
      crate.visible = crate.scale.x > 0.01;
    });
  grow(rig.crates.in, current.masuk);
  grow(rig.crates.out, current.keluar);
  retag(rig.tags.in, fill(rig.words.stageIn, { n: current.masuk }));
  retag(rig.tags.out, fill(rig.words.stageOut, { n: current.keluar }));
  retag(rig.tags.slip, pairText(current));

  const key = `${current.masuk}:${current.keluar}:${view.counts.join(",")}`;
  if (key !== rig.slipKey) rig.slipPop = rig.slipKey === "" ? 1 : 0;
  rig.slipKey = key;
  rig.slipPop = Math.min(1, rig.slipPop + dt / 0.5);
  rig.slip.scale.setScalar(Math.max(0.001, ease(rig.slipPop)));

  forEach(rig.boxes, (b, i) => {
    stepBox(b, view.counts[i] ?? 0, dt);
    const isLit = b.d === hover || b.d === view.picked;
    b.band.emissiveIntensity += ((isLit ? 0.9 : 0) - b.band.emissiveIntensity) * 0.2;
  });
}
