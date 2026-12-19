"use client";

import { map, round, split, toNumber, trim } from "lodash-es";
import type { PaiDrawer } from "@/data/schema/pairing-lab";
import type { StageLabels } from "./stage-kit";

export const PAI_VIEW = "0 0 880 330";

export const HUE = {
  wood: "#7A4E2D",
  front: "#D9B98C",
  edge: "#A87A4F",
  ink: "#F6F0E4",
  dark: "#3B2414",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  thread: "#C0392B",
  muted: "rgba(246,240,228,0.5)",
};

const nums = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), (s) => toNumber(trim(s)));

/** The running example from the stage labels: cabinet size, the drawer Bu Darmi names, and the code she asks for. */
export function exampleOf(t: StageLabels) {
  const [size] = nums(t.size, "5");
  const [n, m] = nums(t.target, "1,2");
  const [ask] = nums(t.askCode, "12");
  return { size, target: { n, m }, ask };
}

export type DrawerTone = "idle" | "lit" | "gold" | "teal" | "warn" | "aisle";

export interface DrawerCell {
  readonly label: string | null;
  readonly tone: DrawerTone;
}

/** Centre of drawer ⟨n, m⟩ (row n down, column m right). */
export const centreOf = (x: number, y: number, cell: number, { m, n }: PaiDrawer) => ({
  cx: round(x + m * cell + cell / 2, 2),
  cy: round(y + n * cell + cell / 2, 2),
});
