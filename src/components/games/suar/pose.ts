import { clamp } from "lodash-es";
import { match } from "ts-pattern";
import type { Boat } from "./state";

/**
 * Where a boat is drawn, from its state alone (so a rebuilt scene puts it
 * back exactly): sailing up its channel, waiting at the answer line, then
 * leaving on through the lit channel, turning home in the dark, or
 * running onto the rocks beside its channel.
 */

export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly tilt: number;
  readonly scale: number;
}

const smooth = (t: number) => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};
/** Smooth progress of the part of [0, 1] between a and b. */
const part = (t: number, a: number, b: number) => smooth((t - a) / (b - a));

export function poseOf(boat: Boat, laneX: number, approach: number): Pose {
  const direction = laneX > 0.01 ? 1 : -1;
  const rest: Pose = { x: laneX, y: 0, z: 0, yaw: 0, tilt: 0, scale: 1 };
  const { t } = boat;
  return match(boat.phase)
    .with("sailing", () => ({ ...rest, z: approach * (1 - smooth(t)), scale: clamp(t * 6, 0.001, 1) }))
    .with("waiting", () => rest)
    .with("leaving", () =>
      match(boat.outcome ?? "anchor")
        .with("safe", () => ({
          ...rest,
          z: -1.3 * smooth(t),
          x: laneX + direction * 1.6 * part(t, 0.35, 1),
          yaw: -direction * (Math.PI / 2) * part(t, 0.3, 0.8),
          scale: Math.max(0.001, 1 - part(t, 0.7, 1)),
        }))
        .with("anchor", "back", () => ({
          ...rest,
          yaw: Math.PI * part(t, 0.25, 0.6),
          z: approach * 0.8 * part(t, 0.55, 1),
          scale: Math.max(0.001, 1 - part(t, 0.75, 1)),
        }))
        .with("aground", () => {
          const k = part(t, 0, 0.45);
          return { x: laneX + direction * 0.42 * k, y: -0.1 * k, z: -0.3 * k, yaw: -direction * 0.5 * k, tilt: direction * 0.45 * k, scale: Math.max(0.001, 1 - part(t, 0.82, 1)) };
        })
        .exhaustive()
    )
    .exhaustive();
}
