/** Belt and warehouse geometry in tiles (the deck and belt are built along x at LANE_Z; see `plan.ts`). */
export const LANE_Z = 3;
export const LANE_START = -0.4;
export const LANE_END = 10.9;
/** Height of a crate's base when it rests on the belt rollers. */
export const CRATE_Y = 0.13;
export const DEPOT_Z = -0.5;
/** Calm queue: slots counted back from the front of the belt. */
export const QUEUE = { capacity: 4, gap: 1.75, front: LANE_END - 1.1, delay: 0.5 };
/** Minimum spacing before a new crate may join a moving belt. */
export const BELT_GAP = 1.5;

export const slotX = (slot: number) => QUEUE.front - slot * QUEUE.gap;
