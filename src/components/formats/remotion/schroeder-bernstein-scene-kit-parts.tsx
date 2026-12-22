"use client";

import React from "react";
import { filter, map, range, round, some } from "lodash-es";
import { ade, hamid, writeNumber } from "@/components/assembly3d/sculpt-korakora-example";
import * as Drawing from "@/components/ui/Drawing";

export const SCHROEDER_BERNSTEIN_VIEW = "0 0 880 330";

export const HUE = {
  sea: "#10202A",
  ternate: "#F06449",
  tidore: "#49B6C6",
  gold: "#EBC163",
  ink: "#F3EAD8",
  muted: "rgba(243,234,216,0.55)",
  berth: "rgba(243,234,216,0.12)",
};

const readIndex = (index: number) => index;

/** The running example: Ternate's fleet ℤ⁺ shown as 1 … 7, Tidore's fleet ℤ shown as −3 … 3. */
export const TERNATE = map(range(1, 8), readIndex);

const readZ = (z: number) => z;

export const TIDORE = map(range(-3, 4), readZ);

/** Kapita Hamid's f(n) = n and Nona Ade's g, shared with the diorama of the rakit. */
export { ade, hamid, writeNumber };

const isEmptyTidoreBerth = (z: number) => {
  const isHamidOfBerth = (berth: number) => hamid(berth) === z;
  return !some(TERNATE, isHamidOfBerth);
};

/** Berths shown that no boat from across takes (g only grows away from 0, so ±40 is exact here): Tidore −3 … 0, Ternate 1. */
export const EMPTY_TIDORE = filter(TIDORE, isEmptyTidoreBerth);

const isEmptyTernateBerth = (berth: number) => {
  const isAdeOfBerth = (z: number) => ade(z) === berth;
  return !some(range(-40, 41), isAdeOfBerth);
};

export const EMPTY_TERNATE = filter(TERNATE, isEmptyTernateBerth);

/** Where each harbour row lies, and the x of slot i (slot 7 is the "…" beyond the view). */
export const ROW = { ternate: 92, tidore: 252 };

export const slotX = (index: number) => 170 + index * 88;

export const MORE_X = slotX(7) + 10;

/** The x of a Ternate berth n and of a Tidore berth z, or the "…" when it lies beyond the rows shown. */
export const ternateX = (berth: number) => (berth >= 1 && berth <= 7 ? slotX(berth - 1) : MORE_X);

export const tidoreX = (z: number) => (z >= -3 && z <= 3 ? slotX(z + 3) : MORE_X);

const ease = (progress: number) => progress * progress * (3 - 2 * progress);

interface From {
  readonly x: number;
  readonly y: number;
}

/** A boat's place between its home (t = 0) and its berth across the strait (t = 1), on a gentle curve. */
export function sailAt(from: From, to: From, progress: number, bend: number) {
  const eased = ease(Math.max(0, Math.min(1, progress)));
  const middleX = (from.x + to.x) / 2 + bend;
  const my = (from.y + to.y) / 2;
  const x = (1 - eased) * (1 - eased) * from.x + 2 * (1 - eased) * eased * middleX + eased * eased * to.x;
  const y = (1 - eased) * (1 - eased) * from.y + 2 * (1 - eased) * eased * my + eased * eased * to.y;
  return { x: round(x, 2), y: round(y, 2) };
}

const BERTH_SVG = {
  plank: { width: 60, height: 30, rx: 6, fill: HUE.berth, strokeWidth: "1.5" },
  berthText: { textAnchor: "middle", fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
} as const;

interface BerthSvgProps {
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly isUp: boolean;
  readonly empty?: number;
}

/** One berth of a harbour: a plank with its number on the land side. */
export function BerthSvg({ x, y, label, isUp, empty = 0 }: BerthSvgProps) {
  const berthStroke = empty > 0 ? HUE.ternate : HUE.muted;
  const berthDash = empty > 0 ? "5 4" : "";
  const labelY = isUp ? y - 24 : y + 38;
  const plank = { x: x - 30, y: y - 15 };
  return (
    <Drawing.Group>
      <Drawing.Rectangle {...plank} {...BERTH_SVG.plank} stroke={berthStroke} strokeDasharray={berthDash} />
      <Drawing.Text x={x} y={labelY} {...BERTH_SVG.berthText}>
        {label}
      </Drawing.Text>
    </Drawing.Group>
  );
}
