"use client";

import { round } from "lodash-es";

export const ENUMERATION_VIEW = "0 0 880 330";

export const HUE = {
  wall: "#B98E5C",
  door: "#7A5232",
  frame: "#2E2018",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.45)",
  ulin: "#3B2A1E",
};

/** How a door looks in a scene: lit with its turn, waiting after the endless run, unknowable, or dark. */
export type DoorState =
  | { kind: "lit"; badge: string; progress: number }
  | { kind: "late"; badge: string; progress: number }
  | { kind: "unknown"; badge: string }
  | { kind: "dark" };

/** X of the centre of door d. */
export const doorX = (x: number, cell: number, from: number, door: number) =>
  round(x + (door - from) * cell + cell / 2, 2);
