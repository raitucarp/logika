import * as THREE from "three";
import { EASE, burst, floatText } from "../engine";
import { disposeObject } from "./crate";
import { doorOf } from "./depot";
import { LANE } from "./lane";
import { CRATE_Y } from "./layout";
import { checkEnd, emitHud, mistake, takeCrate, toast } from "./outcome";
import { equalDepots, fill, hostOf, mismatch, nameOf, praiseKey, rosterText, sameSet } from "./rules";
import type { Crate, World } from "./types";

const crateText = (w: World, crate: Crate) => rosterText(crate.items, w.labels, w.labels.emptyCrate);

/** Wrong target: the crate lurches toward it and bounces back onto the belt. */
async function bump(w: World, crate: Crate, target: THREE.Vector3) {
  const { tw } = w;
  const p = crate.group.position;
  crate.busy = true;
  await tw.to(p, { x: p.x + (target.x - p.x) * 0.3, z: p.z + (target.z - p.z) * 0.3, y: 0.9 }, 0.2);
  await tw.to(p, { x: LANE.at(crate.x), z: LANE.z, y: CRATE_Y }, 0.35, EASE.outBounce);
  crate.busy = false;
}

/** Crate flies in an arc to `target`, shrinks away, then is freed. */
async function fly(w: World, crate: Crate, target: THREE.Vector3, sink: THREE.Vector3) {
  const { tw } = w;
  const p = crate.group.position;
  await Promise.all([
    tw.to(p, { x: target.x, z: target.z }, 0.55, EASE.inOutCubic),
    tw.to(p, { y: 1.7 }, 0.28).then(() => tw.to(p, { y: target.y }, 0.27, EASE.inOutCubic)),
  ]);
  await Promise.all([
    tw.to(p, { x: sink.x, y: sink.y, z: sink.z }, 0.22),
    tw.to(crate.group.scale, { x: 0.15, y: 0.15, z: 0.15 }, 0.22),
  ]);
  disposeObject(crate.group);
}

/** Send the crate to a warehouse: allowed only when both sets have exactly the same elements. */
export function deliver(w: World, crate: Crate, depotIndex: number) {
  const { labels, state, stage } = w;
  const depot = w.depots[hostOf(w.depots, depotIndex)];
  const door = doorOf(depot);
  state.selected = null;
  if (!sameSet(crate.items, depot.set)) {
    const why = mismatch(crate.items, depot.set);
    const template = why.kind === "extra" ? labels.wrongExtra : labels.wrongMissing;
    bump(w, crate, door);
    return mistake(w, fill(template, { item: nameOf(labels)(why.item), sign: depot.sign }), door.clone().setY(1.6));
  }
  const twin = equalDepots(w.depots, crate.items).find((d) => d.index !== depot.index);
  if (twin) {
    emitHud(w);
    return toast(w, fill(labels.blockedTwin, { a: depot.index + 1, b: twin.index + 1 }), "info");
  }
  takeCrate(w, crate);
  state.resolved += 1;
  const vars = { crate: crateText(w, crate), set: rosterText(depot.set, labels, labels.emptySet), sign: depot.sign };
  toast(w, fill(labels[praiseKey(crate.items, depot)], vars), "good");
  emitHud(w);
  fly(w, crate, door, door.clone().setZ(door.z - 0.6)).then(() => {
    burst(stage, door.clone().setY(0.8), stage.palette.gold);
    floatText(stage, door.clone().setY(1.5), "+1", stage.palette.sage);
    checkEnd(w);
  });
}

/** Return the crate to the boat: right only when no warehouse holds exactly its set. */
export function giveBack(w: World, crate: Crate) {
  const { labels, state, stage } = w;
  const boat = new THREE.Vector3(LANE.boat.x, 0.7, LANE.boat.z);
  state.selected = null;
  const equal = equalDepots(w.depots, crate.items)[0];
  if (equal) {
    bump(w, crate, boat);
    const vars = { crate: crateText(w, crate), n: equal.index + 1, sign: equal.sign };
    return mistake(w, fill(labels.badReturn, vars), doorOf(equal).setY(1.6));
  }
  takeCrate(w, crate);
  state.resolved += 1;
  toast(w, fill(labels.okReturn, { crate: crateText(w, crate) }), "good");
  emitHud(w);
  fly(w, crate, boat, boat.clone().setY(0.2)).then(() => {
    burst(stage, boat.clone().setY(1), stage.palette.nila, 14);
    checkEnd(w);
  });
}
