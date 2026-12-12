/** World layout of the harbour (tiles; y is up, +z faces the camera side). */
export const LANE_Z = 3;
export const LANE_START = -0.4;
export const LANE_END = 10.9;
/** Height of a crate's base when it rests on the belt rollers. */
export const CRATE_Y = 0.13;
export const DEPOT_Z = -0.5;
/** Point in front of the warehouse doors where crates land. */
export const DOOR_Z = 0.35;
export const BOAT = { x: -2.35, y: -0.28, z: 3 };
/** Calm queue: slots counted back from the front of the belt. */
export const QUEUE = { capacity: 4, gap: 1.75, front: LANE_END - 1.1, delay: 0.5 };
/** Minimum spacing before a new crate may join a moving belt. */
export const BELT_GAP = 1.5;

/** Warehouses spread evenly along the quay, centred on the belt. */
export const depotX = (index: number, count: number) => {
  const gap = count >= 5 ? 2.05 : 2.5;
  return 5.2 + (index - (count - 1) / 2) * gap;
};

export const slotX = (slot: number) => QUEUE.front - slot * QUEUE.gap;

/** Screen framing: ground point at the screen centre and the extents to keep visible. */
export const VIEW = { center: { x: 3.9, z: 0.7 }, halfWidth: 8.6, halfHeight: 4.9 };

/** Half-height to pass to `setView` so the harbour fits any canvas shape. */
export const viewHalfHeight = (aspect: number) =>
  aspect < 1.1 ? VIEW.halfWidth / 1.25 : Math.max(VIEW.halfHeight, VIEW.halfWidth / aspect);
