import * as THREE from "three";
import { every, sortBy } from "lodash-es";
import { EASE, burst } from "../engine";
import { disposeObject, makeCrate, sizeCrateText } from "./crate";
import { LANE } from "./lane";
import { BELT_GAP, CRATE_Y, LANE_END, LANE_START, QUEUE, slotX } from "./layout";
import { checkEnd, emitHud, mistake, takeCrate, toast } from "./outcome";
import type { Crate, World } from "./types";

const remaining = ({ spec, state }: World) => spec.crates.length - state.spawned;

/** Room on the belt: a calm queue holds a few crates; a moving belt needs a gap at the start. */
const hasRoom = (world: World) =>
  world.spec.belt > 0 ? every(world.crates, ({ isBusy, x }) => !isBusy && x > LANE_START + BELT_GAP) : world.crates.length < QUEUE.capacity;

/** Unload the next crate from the boat: it hops onto the start of the belt. */
function spawn(world: World) {
  const { state, tw, spec, stage } = world;
  const crate = makeCrate(state.spawned, spec.crates[state.spawned], stage.palette);
  sizeCrateText(crate, world.plan.f);
  state.spawned += 1;
  state.clock = 0;
  crate.x = LANE_START;
  crate.isBusy = true;
  const { position } = crate.group;
  position.set(LANE.boat.x, 0.6, LANE.boat.z);
  crate.group.scale.setScalar(0.6);
  stage.root.add(crate.group);
  world.crates = [...world.crates, crate];
  Promise.all([
    tw.to(position, { x: LANE.at(LANE_START), z: LANE.z }, 0.55, EASE.inOutCubic),
    tw.to(crate.group.scale, { x: 1, y: 1, z: 1 }, 0.4, EASE.outBack),
    tw.to(position, { y: 1.3 }, 0.27).then(() => tw.to(position, { y: CRATE_Y }, 0.28, EASE.outBounce)),
  ]).then(() => {
    crate.isBusy = false;
  });
}

/** Space / clicking the empty boat: call the next crate now (faster players finish sooner). */
export function callNext(world: World) {
  if (remaining(world) <= 0) return toast(world, world.labels.callEmpty, "info");
  if (hasRoom(world)) spawn(world);
}

/** A crate that reaches the end of a moving belt splashes into the sea. */
function splash(world: World, crate: Crate) {
  const { group } = crate;
  const { tw, state, labels, stage } = world;
  takeCrate(world, crate);
  state.resolved += 1;
  const { position } = group;
  mistake(world, labels.lost, position.clone().setY(1));
  emitHud(world);
  Promise.all([
    tw.to(position, { x: position.x + 0.9 }, 0.5, EASE.linear),
    tw.to(position, { y: -1.1 }, 0.5, EASE.inOutCubic),
    tw.to(group.rotation, { z: -1.1 }, 0.5),
  ]).then(() => {
    burst(stage, new THREE.Vector3(position.x, -0.2, position.z), stage.palette.paper, 16);
    disposeObject(group);
    checkEnd(world);
  });
}

/** Per-frame belt logic: arrivals, movement (or calm queueing) and falls. */
export function updateBelt(world: World, deltaSeconds: number, elapsed: number) {
  const { state, spec } = world;
  state.clock += deltaSeconds;
  const idle = sortBy(
    world.crates.filter(({ isBusy }) => !isBusy),
    ({ id }) => id
  );
  if (spec.belt > 0) {
    idle.forEach((crate) => (crate.x += spec.belt * deltaSeconds));
    idle.filter(({ x }) => x > LANE_END).forEach((crate) => splash(world, crate));
  } else {
    sortBy(world.crates, ({ id }) => id).forEach((crate, slot) => {
      if (!crate.isBusy) crate.x += (slotX(slot) - crate.x) * Math.min(1, deltaSeconds * 2.6);
    });
  }
  const isDue = spec.belt > 0 ? state.clock >= spec.every : state.clock >= QUEUE.delay;
  if (isDue && remaining(world) > 0 && hasRoom(world)) spawn(world);
  world.crates
    .filter(({ isBusy }) => !isBusy)
    .forEach((crate) => {
      const { id, group } = crate;
      const lifted = id === state.selected ? 0.16 + Math.sin(elapsed * 5) * 0.04 : 0;
      group.position.set(LANE.at(crate.x), CRATE_Y + lifted, LANE.z);
    });
}
