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
export function mergeDepots(w: World, first: number, second: number) {
  const { labels, tw, stage } = w;
  const a = w.depots[hostOf(w.depots, first)];
  const b = w.depots[hostOf(w.depots, second)];
  if (a === b) return;
  if (!sameSet(a.set, b.set)) {
    const why = mismatch(b.set, a.set);
    return mistake(w, fill(labels.mergeBad, { item: nameOf(labels)(why.item), a: a.sign, b: b.sign }), doorOf(b).setY(1.6));
  }
  b.host = a.index;
  a.signs = [...a.signs, ...b.signs];
  b.signs = [];
  placeSigns(w, true);
  tw.to(b.body.material.color, { r: CLOSED.r, g: CLOSED.g, b: CLOSED.b }, 0.6);
  tw.to(b.group.scale, { y: 0.9 * b.group.scale.x }, 0.4, EASE.outBounce);
  burst(stage, doorOf(a).setY(1.4), stage.palette.gold, 26);
  burst(stage, doorOf(b).setY(1.0), stage.palette.paper, 12);
  toast(w, fill(labels.mergeOk, { a: a.sign, b: b.sign }), "good");
  emitHud(w);
  checkEnd(w);
}
