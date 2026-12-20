import * as THREE from "three";
import { EASE, burst } from "../engine";
import { doorOf } from "./depot";
import { checkEnd, emitHud, mistake, toast } from "./outcome";
import { fill, hostOf, mismatch, nameOf, sameSet } from "./rules";
import { placeSigns } from "./signs";
import type { World } from "./types";

const CLOSED = new THREE.Color("#a39b8c");

/**
 * Join warehouse `second` into `first`: legal only when their signs pick out
 * the same set (extensionality), however differently they are worded.
 */
export function mergeDepots(world: World, first: number, second: number) {
  const { labels, tween, stage, depots } = world;
  const depot = depots[hostOf(depots, first)];
  const currentDepot = depots[hostOf(depots, second)];
  if (depot === currentDepot) return;
  if (!sameSet(depot.set, currentDepot.set)) {
    const why = mismatch(currentDepot.set, depot.set);
    return mistake(
      world,
      fill(labels.mergeBad, { item: nameOf(labels)(why.item), a: depot.sign, b: currentDepot.sign }),
      doorOf(currentDepot).setY(1.6)
    );
  }
  currentDepot.host = depot.index;
  depot.signs = [...depot.signs, ...currentDepot.signs];
  currentDepot.signs = [];
  placeSigns(world, true);
  tween.to(currentDepot.body.material.color, { r: CLOSED.r, g: CLOSED.g, b: CLOSED.b }, 0.6);
  tween.to(currentDepot.group.scale, { y: 0.9 * currentDepot.group.scale.x }, 0.4, EASE.outBounce);
  burst(stage, doorOf(depot).setY(1.4), stage.palette.gold, 26);
  burst(stage, doorOf(currentDepot).setY(1.0), stage.palette.paper, 12);
  toast(world, fill(labels.mergeOk, { a: depot.sign, b: currentDepot.sign }), "good");
  emitHud(world);
  checkEnd(world);
}
