import * as THREE from "three";
import { every, sortBy } from "lodash-es";
import { EASE, burst } from "../engine";
import { disposeObject, makeCrate, sizeCrateText } from "./crate";
import { LANE } from "./lane";
import { BELT_GAP, CRATE_Y, LANE_END, LANE_START, QUEUE, slotX } from "./layout";
import { checkEnd, emitHud, mistake, takeCrate, toast } from "./outcome";
import type { Crate, World } from "./types";

const remaining = ({ specification, state }: World) => specification.crates.length - state.spawned;

/** Room on the belt: a calm queue holds a few crates; a moving belt needs a gap at the start. */
const hasRoom = (world: World) => {
  const hasClearedStart = ({ isBusy, x }: Crate) => !isBusy && x > LANE_START + BELT_GAP;
  return world.specification.belt > 0 ? every(world.crates, hasClearedStart) : world.crates.length < QUEUE.capacity;
};

/** Unload the next crate from the boat: it hops onto the start of the belt. */
function spawn(world: World) {
  const { state, tween, specification, stage } = world;
  const crate = makeCrate(state.spawned, specification.crates[state.spawned], stage.palette);
  sizeCrateText(crate, world.plan.textFactor);
  state.spawned += 1;
  state.clock = 0;
  crate.x = LANE_START;
  crate.isBusy = true;
  const { position } = crate.group;
  position.set(LANE.boat.x, 0.6, LANE.boat.z);
  crate.group.scale.setScalar(0.6);
  stage.root.add(crate.group);
  world.crates = [...world.crates, crate];
  const dropOntoBelt = () => tween.to(position, { y: CRATE_Y }, 0.28, EASE.outBounce);
  const setCrateIsBusy = () => {
    crate.isBusy = false;
  };
  Promise.all([
    tween.to(position, { x: LANE.at(LANE_START), z: LANE.z }, 0.55, EASE.inOutCubic),
    tween.to(crate.group.scale, { x: 1, y: 1, z: 1 }, 0.4, EASE.outBack),
    tween.to(position, { y: 1.3 }, 0.27).then(dropOntoBelt),
  ]).then(setCrateIsBusy);
}

/** Space / clicking the empty boat: call the next crate now (faster players finish sooner). */
export function callNext(world: World) {
  if (remaining(world) <= 0) return toast(world, world.labels.callEmpty, "info");
  if (hasRoom(world)) spawn(world);
}

/** A crate that reaches the end of a moving belt splashes into the sea. */
function splash(world: World, crate: Crate) {
  const { group } = crate;
  const { tween, state, labels, stage } = world;
  takeCrate(world, crate);
  state.resolved += 1;
  const { position } = group;
  mistake(world, labels.lost, position.clone().setY(1));
  emitHud(world);
  const sinkCrate = () => {
    burst(stage, new THREE.Vector3(position.x, -0.2, position.z), stage.palette.paper, 16);
    disposeObject(group);
    checkEnd(world);
  };
  Promise.all([
    tween.to(position, { x: position.x + 0.9 }, 0.5, EASE.linear),
    tween.to(position, { y: -1.1 }, 0.5, EASE.inOutCubic),
    tween.to(group.rotation, { z: -1.1 }, 0.5),
  ]).then(sinkCrate);
}

/** Per-frame belt logic: arrivals, movement (or calm queueing) and falls. */
export function updateBelt(world: World, deltaSeconds: number, elapsed: number) {
  const { state, specification } = world;
  state.clock += deltaSeconds;
  const isNotBusy = ({ isBusy }: Crate) => !isBusy;
  const readId = ({ id }: Crate) => id;
  const idle = sortBy(world.crates.filter(isNotBusy), readId);
  if (specification.belt > 0) {
    const setCrateX = (crate: Crate) => (crate.x += specification.belt * deltaSeconds);
    idle.forEach(setCrateX);
    const isXAboveLaneEnd = ({ x }: Crate) => x > LANE_END;
    const splashFallenCrate = (crate: Crate) => splash(world, crate);
    idle.filter(isXAboveLaneEnd).forEach(splashFallenCrate);
  } else {
    const readCrateId = ({ id }: Crate) => id;
    const queueCrate = (crate: Crate, slot: number) => {
      if (!crate.isBusy) crate.x += (slotX(slot) - crate.x) * Math.min(1, deltaSeconds * 2.6);
    };
    sortBy(world.crates, readCrateId).forEach(queueCrate);
  }
  const isDue = specification.belt > 0 ? state.clock >= specification.every : state.clock >= QUEUE.delay;
  if (isDue && remaining(world) > 0 && hasRoom(world)) spawn(world);
  const positionCrate = (crate: Crate) => {
    const { id, group } = crate;
    const lifted = id === state.selected ? 0.16 + Math.sin(elapsed * 5) * 0.04 : 0;
    group.position.set(LANE.at(crate.x), CRATE_Y + lifted, LANE.z);
  };
  world.crates.filter(isNotBusy).forEach(positionCrate);
}
