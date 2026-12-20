import { indexOf, max } from "lodash-es";
import type { FleetSpecification, Specification } from "./types";

/**
 * Slots along the quays: each fleet lays its ghost slots (`lead`), its drawn
 * boats and berths, then its trailing ghosts (`trail`) from slot 0. Both
 * quays share the same slot positions; the window shows slots
 * offset … offset + W − 1.
 */

export const leadOf = ({ lead }: FleetSpecification) => lead ?? 0;
export const spanOf = (fleet: FleetSpecification) => leadOf(fleet) + fleet.items.length + (fleet.trail ?? 0);
export const totalSlots = ({ first, second }: Specification) => max([spanOf(first), spanOf(second)]) ?? 1;

/** The slot of a drawn element, or −1. */
export const slotOf = (fleet: FleetSpecification, id: string) => {
  const index = indexOf(fleet.items, id);
  return index < 0 ? -1 : leadOf(fleet) + index;
};

/** What stands at a slot: a drawn element, a ghost, or nothing. */
export function atSlot(fleet: FleetSpecification, slotIndex: number): { id: string } | "ghost" | null {
  const { items } = fleet;
  const index = slotIndex - leadOf(fleet);
  if (index >= 0 && index < items.length) return { id: items[index] };
  return slotIndex >= 0 && slotIndex < spanOf(fleet) ? "ghost" : null;
}

/** Is a slot inside the window? */
export const inWindow = (slotIndex: number, offset: number, width: number) =>
  slotIndex >= offset && slotIndex < offset + width;
