import { indexOf, max } from "lodash-es";
import type { FleetSpec, Spec } from "./types";

/**
 * Slots along the quays: each fleet lays its ghost slots (`lead`), its drawn
 * boats and berths, then its trailing ghosts (`trail`) from slot 0. Both
 * quays share the same slot positions; the window shows slots
 * offset … offset + W − 1.
 */

export const leadOf = (f: FleetSpec) => f.lead ?? 0;
export const spanOf = (f: FleetSpec) => leadOf(f) + f.items.length + (f.trail ?? 0);
export const totalSlots = (spec: Spec) => max([spanOf(spec.a), spanOf(spec.b)]) ?? 1;

/** The slot of a drawn element, or −1. */
export const slotOf = (f: FleetSpec, id: string) => {
  const i = indexOf(f.items, id);
  return i < 0 ? -1 : leadOf(f) + i;
};

/** What stands at a slot: a drawn element, a ghost, or nothing. */
export function atSlot(f: FleetSpec, s: number): { id: string } | "ghost" | null {
  const i = s - leadOf(f);
  if (i >= 0 && i < f.items.length) return { id: f.items[i] };
  return s >= 0 && s < spanOf(f) ? "ghost" : null;
}

/** Is a slot inside the window? */
export const inWindow = (s: number, offset: number, w: number) => s >= offset && s < offset + w;
