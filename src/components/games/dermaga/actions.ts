import * as THREE from "three";
import { EASE, burst, floatText } from "../engine";
import { disposeObject } from "./crate";
import { doorOf } from "./depot";
import { LANE } from "./lane";
import { CRATE_Y } from "./layout";
import { checkEnd, emitHud, mistake, takeCrate, toast } from "./outcome";
import { equalDepots, fill, hostOf, mismatch, nameOf, praiseKey, rosterText, sameSet } from "./rules";
import type { Crate, World, Depot } from "./types";

const crateText = ({ labels }: World, { items }: Crate) => rosterText(items, labels, labels.emptyCrate);

/** Wrong target: the crate lurches toward it and bounces back onto the belt. */
async function bump(world: World, crate: Crate, target: THREE.Vector3) {
  const { tween } = world;
  const { position } = crate.group;
  crate.isBusy = true;
  await tween.to(
    position,
    { x: position.x + (target.x - position.x) * 0.3, z: position.z + (target.z - position.z) * 0.3, y: 0.9 },
    0.2
  );
  await tween.to(position, { x: LANE.at(crate.x), z: LANE.z, y: CRATE_Y }, 0.35, EASE.outBounce);
  crate.isBusy = false;
}

/** Crate flies in an arc to `target`, shrinks away, then is freed. */
async function fly(world: World, crate: Crate, target: THREE.Vector3, sink: THREE.Vector3) {
  const { group } = crate;
  const { tween } = world;
  const { position } = group;
  const lowerCrate = () => tween.to(position, { y: target.y }, 0.27, EASE.inOutCubic);
  await Promise.all([
    tween.to(position, { x: target.x, z: target.z }, 0.55, EASE.inOutCubic),
    tween.to(position, { y: 1.7 }, 0.28).then(lowerCrate),
  ]);
  await Promise.all([
    tween.to(position, { x: sink.x, y: sink.y, z: sink.z }, 0.22),
    tween.to(group.scale, { x: 0.15, y: 0.15, z: 0.15 }, 0.22),
  ]);
  disposeObject(group);
}

/** Send the crate to a warehouse: allowed only when both sets have exactly the same elements. */
export function deliver(world: World, crate: Crate, depotIndex: number) {
  const { items } = crate;
  const { labels, state, stage, depots } = world;
  const depot = depots[hostOf(depots, depotIndex)];
  const door = doorOf(depot);
  state.selected = null;
  if (!sameSet(items, depot.set)) {
    const why = mismatch(items, depot.set);
    const template = why.kind === "extra" ? labels.wrongExtra : labels.wrongMissing;
    bump(world, crate, door);
    return mistake(world, fill(template, { item: nameOf(labels)(why.item), sign: depot.sign }), door.clone().setY(1.6));
  }
  const isNotIndex = ({ index }: Depot) => index !== depot.index;
  const twin = equalDepots(depots, items).find(isNotIndex);
  if (twin) {
    emitHud(world);
    return toast(world, fill(labels.blockedTwin, { a: depot.index + 1, b: twin.index + 1 }), "info");
  }
  takeCrate(world, crate);
  state.resolved += 1;
  const variables = {
    crate: crateText(world, crate),
    set: rosterText(depot.set, labels, labels.emptySet),
    sign: depot.sign,
  };
  toast(world, fill(labels[praiseKey(items, depot)], variables), "good");
  emitHud(world);
  const showDelivery = () => {
    burst(stage, door.clone().setY(0.8), stage.palette.gold);
    floatText(stage, door.clone().setY(1.5), "+1", stage.palette.sage);
    checkEnd(world);
  };
  fly(world, crate, door, door.clone().setZ(door.z - 0.6)).then(showDelivery);
}

/** Return the crate to the boat: right only when no warehouse holds exactly its set. */
export function giveBack(world: World, crate: Crate) {
  const { labels, state, stage, depots } = world;
  const boat = new THREE.Vector3(LANE.boat.x, 0.7, LANE.boat.z);
  state.selected = null;
  const equal = equalDepots(depots, crate.items)[0];
  if (equal) {
    bump(world, crate, boat);
    const variables = { crate: crateText(world, crate), n: equal.index + 1, sign: equal.sign };
    return mistake(world, fill(labels.badReturn, variables), doorOf(equal).setY(1.6));
  }
  takeCrate(world, crate);
  state.resolved += 1;
  toast(world, fill(labels.okReturn, { crate: crateText(world, crate) }), "good");
  emitHud(world);
  const showReturn = () => {
    burst(stage, boat.clone().setY(1), stage.palette.nila, 14);
    checkEnd(world);
  };
  fly(world, crate, boat, boat.clone().setY(0.2)).then(showReturn);
}
