import { clamp, constant } from "lodash-es";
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

const smooth = (progress: number) => {
  const clampedProgress = clamp(progress, 0, 1);
  return clampedProgress * clampedProgress * (3 - 2 * clampedProgress);
};
/** Smooth progress of the part of [0, 1] between a and b. */
const part = (progress: number, first: number, second: number) => smooth((progress - first) / (second - first));

export function poseOf(boat: Boat, laneX: number, approach: number): Pose {
  const direction = laneX > 0.01 ? 1 : -1;
  const rest: Pose = { x: laneX, y: 0, z: 0, yaw: 0, tilt: 0, scale: 1 };
  const { progress } = boat;
  const whenSailing = () => ({ ...rest, z: approach * (1 - smooth(progress)), scale: clamp(progress * 6, 0.001, 1) });
  const whenLeaving = () => {
    const whenSafe = () => ({
      ...rest,
      z: -1.3 * smooth(progress),
      x: laneX + direction * 1.6 * part(progress, 0.35, 1),
      yaw: -direction * (Math.PI / 2) * part(progress, 0.3, 0.8),
      scale: Math.max(0.001, 1 - part(progress, 0.7, 1)),
    });
    const whenAnchorOrBack = () => ({
      ...rest,
      yaw: Math.PI * part(progress, 0.25, 0.6),
      z: approach * 0.8 * part(progress, 0.55, 1),
      scale: Math.max(0.001, 1 - part(progress, 0.75, 1)),
    });
    const whenAground = () => {
      const groundingProgress = part(progress, 0, 0.45);
      return {
        x: laneX + direction * 0.42 * groundingProgress,
        y: -0.1 * groundingProgress,
        z: -0.3 * groundingProgress,
        yaw: -direction * 0.5 * groundingProgress,
        tilt: direction * 0.45 * groundingProgress,
        scale: Math.max(0.001, 1 - part(progress, 0.82, 1)),
      };
    };
    return match(boat.outcome ?? "anchor")
      .with("safe", whenSafe)
      .with("anchor", "back", whenAnchorOrBack)
      .with("aground", whenAground)
      .exhaustive();
  };
  return match(boat.phase)
    .with("sailing", whenSailing)
    .with("waiting", constant(rest))
    .with("leaving", whenLeaving)
    .exhaustive();
}
