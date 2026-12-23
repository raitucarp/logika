import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import { LANE, TIMING } from "./play/harbour-types";
import type { BeltDestination, Departure, Destination, HarbourCrate, WarehouseDestination } from "./play/harbour-types";
import { BELT_LINE, doorPlaceOf, spanWidth, type HarbourLayout } from "./harbour-layout";
import type { Place } from "@/components/style-sheet/diorama/DioramaBlock";

/**
 * Where a crate is drawn at a moment of play: riding the belt, hopping off the boat, lurching at a wrong door, or
 * flying away. Pure arithmetic on the play state, so the scene only copies the answer onto its meshes each frame.
 */
export interface CratePose {
  readonly position: Place;
  readonly scale: number;
  /** Roll about the belt's direction, for a crate tipping into the sea. */
  readonly roll: number;
}

export const GAME_CRATE = { width: 0.56, height: 0.3 } as const;
const REST_Y = BELT_LINE.top + 0.03 + GAME_CRATE.height / 2;
/** Where crates wait in the boat before they come ashore, relative to the boat's mooring. */
const HOLD: Place = [-1.35, 0.02, 2.25];
const LIFT = { chosen: 0.24, sway: 0.035, hop: 0.75, flight: 1.5 } as const;
/** Part of a belt end left free at each end of the rollers. */
const BELT_MARGIN = { start: 0.35, end: 0.1 } as const;

const linear = (progress: number) => progress;
const outCubic = (progress: number) => 1 - (1 - progress) ** 3;
const inOutCubic = (progress: number) => (progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2);
const outBack = (progress: number) => 1 + 2.70158 * (progress - 1) ** 3 + 1.70158 * (progress - 1) ** 2;
/** A dropped weight that bounces twice before it rests. */
const outBounce = (progress: number) => 1 - Math.abs(Math.cos(progress * Math.PI * 2.5)) * (1 - progress) ** 2;

const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;
const mixPlace = ([fromX, fromY, fromZ]: Place, [toX, toY, toZ]: Place, progress: number): Place => [
  mix(fromX, toX, progress),
  mix(fromY, toY, progress),
  mix(fromZ, toZ, progress),
];
/** Up and down again: zero at both ends, one in the middle. */
const arc = (progress: number) => Math.sin(progress * Math.PI);
const progressOf = (now: number, start: number, duration: number) => clamp((now - start) / duration, 0, 1);

/** Belt tiles to metres along the pier. */
export function beltPlaceOf({ belt }: HarbourLayout, x: number): Place {
  const usable = spanWidth(belt) - BELT_MARGIN.start - BELT_MARGIN.end;
  const along = (x - LANE.start) / (LANE.end - LANE.start);
  return [belt.left + BELT_MARGIN.start + along * usable, REST_Y, BELT_LINE.z];
}

export const holdPlaceOf = ({ shift }: HarbourLayout): Place => [HOLD[0] + shift, HOLD[1], HOLD[2]];

/** The middle of a place of the harbour: a warehouse door, the boat's hold, or a spot on the belt. */
export function destinationPlaceOf(layout: HarbourLayout, destination: Destination): Place {
  const whenWarehouse = ({ index }: WarehouseDestination) => doorPlaceOf(layout.warehouses[index]);
  const whenBoat = () => holdPlaceOf(layout);
  const whenBelt = ({ x }: BeltDestination) => beltPlaceOf(layout, x);
  return match(destination)
    .with({ kind: "warehouse" }, whenWarehouse)
    .with({ kind: "boat" }, whenBoat)
    .with({ kind: "belt" }, whenBelt)
    .exhaustive();
}

/** A crate on the belt, hopping on, or bouncing back from a wrong target. */
export function ridingPose(layout: HarbourLayout, crate: HarbourCrate, now: number, isChosen: boolean): CratePose {
  const resting = beltPlaceOf(layout, crate.x);
  const chosenLift = isChosen ? LIFT.chosen + Math.sin(now * 5) * LIFT.sway : 0;
  const settled: Place = [resting[0], resting[1] + chosenLift, resting[2]];
  const hop = progressOf(now, crate.arrivedAt, TIMING.hop);
  if (hop < 1) {
    const [x, y, z] = mixPlace(holdPlaceOf(layout), resting, inOutCubic(hop));
    return { position: [x, y + arc(hop) * LIFT.hop, z], scale: mix(0.6, 1, outBack(hop)), roll: 0 };
  }
  if (!crate.bump || now >= crate.busyUntil) return { position: settled, scale: 1, roll: 0 };
  const target = destinationPlaceOf(layout, crate.bump.destination);
  const lurch: Place = mixPlace(resting, target, 0.3);
  const lunge = progressOf(now, crate.bump.at, 0.2);
  const back = progressOf(now, crate.bump.at + 0.2, TIMING.bump - 0.2);
  const reached: Place = [lurch[0], resting[1] + 0.55, lurch[2]];
  const position = back > 0 ? mixPlace(reached, resting, outBounce(back)) : mixPlace(resting, reached, outCubic(lunge));
  return { position, scale: 1, roll: 0 };
}

/** A crate leaving: an arc into a doorway or back aboard, shrinking as it goes in, or a tip over the end into the sea. */
export function departurePose(layout: HarbourLayout, { crate, kind, index, at }: Departure, now: number): CratePose {
  const start = beltPlaceOf(layout, crate.x);
  if (kind === "sea") {
    const fall = progressOf(now, at, TIMING.splash);
    const [x, , z] = start;
    return {
      position: [x + linear(fall) * 0.45, mix(start[1], -0.75, inOutCubic(fall)), z],
      scale: 1,
      roll: -1.1 * fall,
    };
  }
  const target = kind === "warehouse" ? doorPlaceOf(layout.warehouses[index]) : holdPlaceOf(layout);
  const flight = progressOf(now, at, 0.55);
  const sink = progressOf(now, at + 0.55, TIMING.flight - 0.55);
  if (sink === 0) {
    const [x, y, z] = mixPlace(start, target, inOutCubic(flight));
    return { position: [x, y + arc(flight) * LIFT.flight, z], scale: 1, roll: 0 };
  }
  const inside: Place =
    kind === "warehouse" ? [target[0], target[1], target[2] - 0.6] : [target[0], target[1] - 0.2, target[2]];
  return { position: mixPlace(target, inside, sink), scale: mix(1, 0.15, sink), roll: 0 };
}

/** With motion turned off, crates go straight to where they rest and vanish when they leave. */
export const stillPose = (layout: HarbourLayout, crate: HarbourCrate, isChosen: boolean): CratePose => {
  const [x, y, z] = beltPlaceOf(layout, crate.x);
  return { position: [x, y + (isChosen ? LIFT.chosen : 0), z], scale: 1, roll: 0 };
};
