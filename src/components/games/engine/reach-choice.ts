import { compact, filter, map, minBy, uniq } from "lodash-es";

/**
 * Which target, if any, a finger takes when it landed on nothing pickable.
 * Kept apart from the raycasting so the rule can be read and tested alone.
 *
 * Quiz fairness comes first: answer options sit close together, and a child
 * must never be marked wrong for an answer they did not choose. So the floor
 * takes a target only when it is plainly the one meant: it is the only target
 * on the nearest ring that meets anything and on the ring just past it (one
 * step out is 5.5 px, under the 8 px a fingertip cannot tell apart), and it is
 * drawn small. A tap between two targets takes nothing, and the game does what
 * it does for a tap on empty ground. A large target is easy to hit exactly, so
 * the floor leaves it alone.
 */

/** What one ring point met: the id of the target there, or null for nothing. */
export interface RingHit {
  readonly ringIndex: number;
  readonly targetId: string | null;
}

export type SmallTargetTest = (targetId: string) => boolean;

/** Rings past the first one that meets a target that still count as just as near. */
export const AMBIGUOUS_RING_SPAN = 1;

const isMet = ({ targetId }: RingHit) => targetId !== null;

/** The nearest ring that meets any target, or null when no ring does. */
export function firstMetRing(ringHits: readonly RingHit[]): number | null {
  const nearestHit = minBy(filter(ringHits, isMet), "ringIndex");
  return nearestHit ? nearestHit.ringIndex : null;
}

/** The one small target plainly meant by the finger, or null when none is or two are equally near. */
export function chooseReachedTarget(ringHits: readonly RingHit[], isSmallTarget: SmallTargetTest): string | null {
  const firstRing = firstMetRing(ringHits);
  if (firstRing === null) return null;
  const isAsNear = ({ ringIndex }: RingHit) => ringIndex <= firstRing + AMBIGUOUS_RING_SPAN;
  const nearTargets = uniq(compact(map(filter(ringHits, isAsNear), "targetId")));
  if (nearTargets.length !== 1) return null;
  const [targetId] = nearTargets;
  return isSmallTarget(targetId) ? targetId : null;
}
