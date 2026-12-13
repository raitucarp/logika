import * as THREE from "three";
import { every, sortBy } from "lodash-es";
import { EASE, burst } from "../engine";
import { disposeObject, makeCrate, sizeCrateText } from "./crate";
import { LANE } from "./lane";
import { BELT_GAP, CRATE_Y, LANE_END, LANE_START, QUEUE, slotX } from "./layout";
import { checkEnd, emitHud, mistake, takeCrate, toast } from "./outcome";
import type { Crate, World } from "./types";

const remaining = (w: World) => w.spec.crates.length - w.state.spawned;

/** Room on the belt: a calm queue holds a few crates; a moving belt needs a gap at the start. */
const hasRoom = (w: World) =>
  w.spec.belt > 0 ? every(w.crates, (c) => !c.busy && c.x > LANE_START + BELT_GAP) : w.crates.length < QUEUE.capacity;

/** Unload the next crate from the boat: it hops onto the start of the belt. */
function spawn(w: World) {
  const { state, tw } = w;
  const crate = makeCrate(state.spawned, w.spec.crates[state.spawned], w.stage.palette);
  sizeCrateText(crate, w.plan.f);
  state.spawned += 1;
  state.clock = 0;
  crate.x = LANE_START;
  crate.busy = true;
  const p = crate.group.position;
  p.set(LANE.boat.x, 0.6, LANE.boat.z);
  crate.group.scale.setScalar(0.6);
  w.stage.root.add(crate.group);
  w.crates = [...w.crates, crate];
  Promise.all([
    tw.to(p, { x: LANE.at(LANE_START), z: LANE.z }, 0.55, EASE.inOutCubic),
    tw.to(crate.group.scale, { x: 1, y: 1, z: 1 }, 0.4, EASE.outBack),
    tw.to(p, { y: 1.3 }, 0.27).then(() => tw.to(p, { y: CRATE_Y }, 0.28, EASE.outBounce)),
  ]).then(() => {
    crate.busy = false;
  });
}

/** Space / clicking the empty boat: call the next crate now (faster players finish sooner). */
export function callNext(w: World) {
  if (remaining(w) <= 0) return toast(w, w.labels.callEmpty, "info");
  if (hasRoom(w)) spawn(w);
}

/** A crate that reaches the end of a moving belt splashes into the sea. */
function splash(w: World, crate: Crate) {
  const { tw, state } = w;
  takeCrate(w, crate);
  state.resolved += 1;
  const p = crate.group.position;
  mistake(w, w.labels.lost, p.clone().setY(1));
  emitHud(w);
  Promise.all([
    tw.to(p, { x: p.x + 0.9 }, 0.5, EASE.linear),
    tw.to(p, { y: -1.1 }, 0.5, EASE.inOutCubic),
    tw.to(crate.group.rotation, { z: -1.1 }, 0.5),
  ]).then(() => {
    burst(w.stage, new THREE.Vector3(p.x, -0.2, p.z), w.stage.palette.paper, 16);
    disposeObject(crate.group);
    checkEnd(w);
  });
}

/** Per-frame belt logic: arrivals, movement (or calm queueing) and falls. */
export function updateBelt(w: World, dt: number, elapsed: number) {
  const { state, spec } = w;
  state.clock += dt;
  const idle = sortBy(
    w.crates.filter((c) => !c.busy),
    (c) => c.id
  );
  if (spec.belt > 0) {
    idle.forEach((c) => (c.x += spec.belt * dt));
    idle.filter((c) => c.x > LANE_END).forEach((c) => splash(w, c));
  } else {
    sortBy(w.crates, (c) => c.id).forEach((c, slot) => {
      if (!c.busy) c.x += (slotX(slot) - c.x) * Math.min(1, dt * 2.6);
    });
  }
  const due = spec.belt > 0 ? state.clock >= spec.every : state.clock >= QUEUE.delay;
  if (due && remaining(w) > 0 && hasRoom(w)) spawn(w);
  w.crates
    .filter((c) => !c.busy)
    .forEach((c) => {
      const lifted = c.id === state.selected ? 0.16 + Math.sin(elapsed * 5) * 0.04 : 0;
      c.group.position.set(LANE.at(c.x), CRATE_Y + lifted, LANE.z);
    });
}
