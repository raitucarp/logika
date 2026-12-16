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

export function buildShed(spec: Spec, labels: Labels, plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const numbers = spec.shed ?? [];
  if (numbers.length === 0) return { group, sync: () => undefined, tick: () => undefined };
  const first = plan.shed[0];
  const len = plan.shed.length;
  const deck = makeBlock(1.3, 0.16, 1.3 * len + 0.4, { color: DECK, halftone: 0.35, grid: true, gridColor: "#6d4a2a" }, 0.05);
  deck.position.copy(worldOf([first[0] + (1.3 * (len - 1)) / 2, first[1]], -0.12));
  const roofMat = makeRisoMaterial({ color: palette.clay, halftone: 0.4 });
  const roof = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 1.3 * len + 0.4), roofMat));
  roof.position.copy(worldOf([first[0] + (1.3 * (len - 1)) / 2, first[1] - 0.7], 0.45));
  const crates = map(numbers, (n, i) => {
    const c = makeCrate(`shed${i}`, "shed", palette, plan.k, plan.crateLabelY);
    c.group.userData.crate = undefined;
    c.group.userData.shed = i;
    c.group.position.copy(worldOf(plan.shed[i]));
    c.setText(fill(labels.bareText, { n }), "plain");
    return c;
  });
  const ring = makeMarker(palette.gold, 0.5);
  ring.visible = false;
  const sign = label(labels.shedSign, { color: palette.paper, background: palette.clay, border: palette.ink, size: 0.3 }, plan.k);
  sign.position.copy(worldOf(plan.shedSign, 0.35));
  addAll(group, deck, roof, ...map(crates, "group"), ring, sign);
  const life = { left: numbers.map((_, i) => i), pick: null as number | null };

  /** Which shed crates are still waiting, and which one is picked. */
  const sync = (left: number[], pick: number | null) => {
    life.left = left;
    life.pick = pick;
    ring.visible = pick !== null;
    if (pick !== null) ring.position.copy(worldOf(plan.shed[pick], 0.03));
    crates.forEach((c, i) => {
      if (!includes(left, i) && !c.isGone()) c.leave();
      if (includes(left, i) && c.isGone()) c.stay();
    });
  };

  const tick = (dt: number, elapsed: number) =>
    crates.forEach((c, i) => {
      const lift = life.pick === i ? 0.25 : 0;
      const done = c.tick(dt, elapsed, worldOf(plan.shed[i], lift));
      c.group.visible = !done;
    });

  return { group, sync, tick };
}

export type ShedView = ReturnType<typeof buildShed>;
