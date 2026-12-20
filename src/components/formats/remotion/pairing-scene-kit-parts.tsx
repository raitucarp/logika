"use client";

import { map, round, split, toNumber, trim } from "lodash-es";
import type { PairingDrawer } from "@/data/schema/pairing-lab";
import type { StageLabels } from "./stage-kit";

export const PAIRING_VIEW = "0 0 880 330";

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

const createNumber = (part: string) => toNumber(trim(part));

const numbers = (raw: string | undefined, fallback: string) => map(split(raw ?? fallback, ","), createNumber);

/** The running example from the stage labels: cabinet size, the drawer Bu Darmi names, and the code she asks for. */
export function exampleOf(labels: StageLabels) {
  const [size] = numbers(labels.size, "5");
  const [first, second] = numbers(labels.target, "1,2");
  const [ask] = numbers(labels.askCode, "12");
  return { size, target: { first, second }, ask };
}

export type DrawerTone = "idle" | "lit" | "gold" | "teal" | "warn" | "aisle";

export interface DrawerCell {
  readonly label: string | null;
  readonly tone: DrawerTone;
}

/** Centre of drawer ⟨n, m⟩ (row n down, column m right). */
export const centreOf = (x: number, y: number, cell: number, { second, first }: PairingDrawer) => ({
  centerX: round(x + second * cell + cell / 2, 2),
  centerY: round(y + first * cell + cell / 2, 2),
});
