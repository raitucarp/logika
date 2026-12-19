import { indexOf, max } from "lodash-es";
import type { FleetSpec, Spec } from "./types";

/**
 * Slots along the quays: each fleet lays its ghost slots (`lead`), its drawn
 * boats and berths, then its trailing ghosts (`trail`) from slot 0. Both
 * quays share the same slot positions; the window shows slots
 * offset … offset + W − 1.
 */

export const leadOf = ({ lead }: FleetSpec) => lead ?? 0;
export const spanOf = (fleet: FleetSpec) => leadOf(fleet) + fleet.items.length + (fleet.trail ?? 0);
export const totalSlots = ({ a, b }: Spec) => max([spanOf(a), spanOf(b)]) ?? 1;

/** The slot of a drawn element, or −1. */
export const slotOf = (fleet: FleetSpec, id: string) => {
  const index = indexOf(fleet.items, id);
  return index < 0 ? -1 : leadOf(fleet) + index;
};

/** What stands at a slot: a drawn element, a ghost, or nothing. */
export function atSlot(fleet: FleetSpec, s: number): { id: string } | "ghost" | null {
  const { items } = fleet;
  const i = s - leadOf(fleet);
  if (i >= 0 && i < items.length) return { id: items[i] };
  return s >= 0 && s < spanOf(fleet) ? "ghost" : null;
}

/** Is a slot inside the window? */
export const inWindow = (s: number, offset: number, width: number) => s >= offset && s < offset + width;
