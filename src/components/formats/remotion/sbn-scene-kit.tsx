"use client";

import React from "react";
import { filter, map, range, round, some } from "lodash-es";
import { ade, hamid, writeNum } from "@/components/assembly3d/sculpt-korakora-example";
import type { StageLabels } from "./stage-kit";

export const SBN_VIEW = "0 0 880 330";

export const HUE = {
  sea: "#10202A",
  ternate: "#F06449",
  tidore: "#49B6C6",
  gold: "#EBC163",
  ink: "#F3EAD8",
  muted: "rgba(243,234,216,0.55)",
  berth: "rgba(243,234,216,0.12)",
};

/** The running example: Ternate's fleet ℤ⁺ shown as 1 … 7, Tidore's fleet ℤ shown as −3 … 3. */
export const TERNATE = map(range(1, 8), (n) => n);
export const TIDORE = map(range(-3, 4), (z) => z);
/** Kapita Hamid's f(n) = n and Nona Ade's g, shared with the diorama of the rakit. */
export { ade, hamid, writeNum };
/** Berths shown that no boat from across takes (g only grows away from 0, so ±40 is exact here): Tidore −3 … 0, Ternate 1. */
export const EMPTY_TIDORE = filter(TIDORE, (z) => !some(TERNATE, (n) => hamid(n) === z));
export const EMPTY_TERNATE = filter(TERNATE, (n) => !some(range(-40, 41), (z) => ade(z) === n));

/** Where each harbour row lies, and the x of slot i (slot 7 is the "…" beyond the view). */
export const ROW = { ternate: 92, tidore: 252 };
export const slotX = (i: number) => 170 + i * 88;
export const MORE_X = slotX(7) + 10;

/** The x of a Ternate berth n and of a Tidore berth z, or the "…" when it lies beyond the rows shown. */
export const ternateX = (n: number) => (n >= 1 && n <= 7 ? slotX(n - 1) : MORE_X);
export const tidoreX = (z: number) => (z >= -3 && z <= 3 ? slotX(z + 3) : MORE_X);

const ease = (t: number) => t * t * (3 - 2 * t);

/** A boat's place between its home (t = 0) and its berth across the strait (t = 1), on a gentle curve. */
export function sailAt(from: { readonly x: number; readonly y: number }, to: { readonly x: number; readonly y: number }, t: number, bend: number) {
  const e = ease(Math.max(0, Math.min(1, t)));
  const mx = (from.x + to.x) / 2 + bend;
  const my = (from.y + to.y) / 2;
  const x = (1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * mx + e * e * to.x;
  const y = (1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * my + e * e * to.y;
  return { x: round(x, 2), y: round(y, 2) };
}

/** One berth of a harbour: a plank with its number on the land side. */
export function BerthSvg({ x, y, label, isUp, empty = 0 }: { readonly x: number; readonly y: number; readonly label: string; readonly isUp: boolean; readonly empty?: number }) {
  const berthStroke = empty > 0 ? HUE.ternate : HUE.muted;
  const berthDash = empty > 0 ? "5 4" : "";
  const labelY = isUp ? y - 24 : y + 38;
  return (
    <g>
      <rect x={x - 30} y={y - 15} width={60} height={30} rx={6} fill={HUE.berth} stroke={berthStroke} strokeWidth="1.5" strokeDasharray={berthDash} />
      <text x={x} y={labelY} textAnchor="middle" fill={HUE.ink} fontSize="17" fontWeight="bold">{label}</text>
    </g>
  );
}

/** A kora-kora seen from above with its outrigger booms, its number on its deck. */
export function BoatSvg({ x, y, n, color, opacity = 1 }: { readonly x: number; readonly y: number; readonly n: string; readonly color: string; readonly opacity?: number }) {
  return (
    <g opacity={round(opacity, 2)}>
      <line x1={x - 32} y1={y} x2={x + 32} y2={y} stroke={HUE.muted} strokeWidth="2" />
      <path d={`M${x - 28} ${y} Q ${x} ${y - 16} ${x + 28} ${y} Q ${x} ${y + 16} ${x - 28} ${y} Z`} fill={color} stroke={HUE.sea} strokeWidth="1.5" />
      <text x={x} y={y + 6} textAnchor="middle" fill={HUE.sea} fontSize="16" fontWeight="bold">{n}</text>
    </g>
  );
}

/** A small tag over or under a berth, e.g. "kosong". */
export function TagSvg({ x, y, text, color, opacity }: { readonly x: number; readonly y: number; readonly text: string; readonly color: string; readonly opacity: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill={color} fontSize="15" fontWeight="bold" opacity={round(opacity, 2)}>{text}</text>
  );
}

/** Both harbour rows with their berth numbers and names, and the "…" past each row. */
export function Harbours({ t, emptyTernate = [], emptyTidore = [], fade = 1 }: { readonly t: StageLabels; readonly emptyTernate?: number[]; readonly emptyTidore?: number[]; readonly fade?: number }) {
  const ternateBerths = map(TERNATE, (n, i) => {
    const berthFade = emptyTernate.includes(n) ? fade : 0;
    return <BerthSvg key={`t${n}`} x={slotX(i)} y={ROW.ternate} label={writeNum(n)} isUp empty={berthFade} />;
  });
  const tidoreBerths = map(TIDORE, (z, i) => {
    const berthFade = emptyTidore.includes(z) ? fade : 0;
    return <BerthSvg key={`d${z}`} x={slotX(i)} y={ROW.tidore} label={writeNum(z)} isUp={false} empty={berthFade} />;
  });
  return (
    <g>
      <text x={24} y={ROW.ternate + 6} fill={HUE.ternate} fontSize="17" fontWeight="bold">{t.ternateRow}</text>
      <text x={24} y={ROW.tidore + 6} fill={HUE.tidore} fontSize="17" fontWeight="bold">{t.tidoreRow}</text>
      {ternateBerths}
      {tidoreBerths}
      <text x={MORE_X} y={ROW.ternate + 6} textAnchor="middle" fill={HUE.muted} fontSize="20" fontWeight="bold">…</text>
      <text x={MORE_X} y={ROW.tidore + 6} textAnchor="middle" fill={HUE.muted} fontSize="20" fontWeight="bold">…</text>
    </g>
  );
}
