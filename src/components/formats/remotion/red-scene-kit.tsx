"use client";

import React from "react";
import { join, map, round, split, toNumber, trim } from "lodash-es";
import { match } from "ts-pattern";
import type { RedSetKind, RedSetRule } from "@/data/schema/reduction-lab";
import type { Bit } from "../labs/red-math";
import type { StageLabels } from "./stage-kit";

export const RED_VIEW = "0 0 880 330";

export const HUE = {
  night: "#0F1A30",
  log: "#7A4A22",
  band: "#C9A25A",
  fire: "#F6B73C",
  ink: "#F3EAD8",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  muted: "rgba(243,234,216,0.5)",
  zero: "rgba(243,234,216,0.12)",
};

/** A set written in the stage labels: "evens", "multiples:3", "finite:1-2-3" or "periodic:110". */
export function parseRule(raw: string): RedSetRule {
  const [head, arg = ""] = map(split(raw, ":"), trim);
  return match(head)
    .with("multiples", (kind) => ({ kind, k: toNumber(arg) || 1 }))
    .with("finite", (kind) => ({ kind, members: arg ? map(split(arg, "-"), toNumber) : [] }))
    .with("periodic", (kind) => ({ kind, period: arg || "0" }))
    .otherwise(() => ({ kind: head as RedSetKind }));
}

/** The running example from the stage labels: Iman's list of sets and the pattern Kak Ros reads back. */
export function exampleOf(t: StageLabels) {
  const list = map(split(t.list ?? "all,evens,empty,squares,primes,odds", ","), parseRule);
  return { list, names: map(split(t.listNames ?? "", ","), trim), readPeriod: t.readPeriod ?? "1100" };
}

const SUBS = "₀₁₂₃₄₅₆₇₈₉";
/** Z with a subscript index, e.g. Z₃. */
export const zName = (k: number) => `Z${join(map(String(k), (d) => SUBS[toNumber(d)]), "")}`;

/** A plain-text set listing for the stage, e.g. {1, 3, 4, …}. */
export const plainSet = (members: number[], hasMore: boolean) => (members.length === 0 && !hasMore ? "∅" : `{${join(members, ", ")}${hasMore ? ", …" : ""}}`);

/** One log cannon seen from the bank, pointing up over the river; `fire` (0 … 1) is the light, smoke and sound ring of a blast. */
export function CannonSvg({ x, y, n, fire }: { readonly x: number; readonly y: number; readonly n: number; readonly fire: number }) {
  const blastRing = fire > 0 ? <circle cx={x + 10} cy={y - 22} r={round(8 + (1 - fire) * 18, 2)} fill="none" stroke={HUE.gold} strokeWidth="2" opacity={round(fire * 0.8, 2)} /> : null;
  const flame = fire > 0 ? <circle cx={x + 10} cy={y - 22} r={round(6 + fire * 6, 2)} fill={HUE.fire} opacity={round(fire, 2)} /> : null;
  const smokePuff = fire > 0 ? <circle cx={x + 16} cy={y - 36 + fire * 8} r={round(5 + (1 - fire) * 6, 2)} fill="#D8DDE6" opacity={round(fire * 0.5, 2)} /> : null;
  const muzzleStroke = fire > 0 ? HUE.fire : "#4A3A2A";
  const numberFill = fire > 0 ? HUE.gold : HUE.muted;
  return (
    <g>
      {blastRing}
      {flame}
      {smokePuff}
      <g transform={`rotate(-28 ${x} ${y})`}>
        <rect x={x - 14} y={y - 7} width={30} height={14} rx={6} fill={HUE.log} stroke={muzzleStroke} strokeWidth="2" />
        <rect x={x - 4} y={y - 7} width={3} height={14} fill={HUE.band} />
        <rect x={x + 7} y={y - 7} width={3} height={14} fill={HUE.band} />
      </g>
      <text x={x} y={y + 24} textAnchor="middle" fill={numberFill} fontSize="14" fontWeight="bold">{n}</text>
    </g>
  );
}

/** One place of a pattern: a 0 or 1 in a little cell, its tone telling what it is. */
export function BitSvg({ x, y, bit, tone = "plain", opacity = 1, w = 36 }: { readonly x: number; readonly y: number; readonly bit: Bit; readonly tone?: "plain" | "teal" | "warn"; readonly opacity?: number; readonly w?: number }) {
  const fill = match({ tone, bit })
    .with({ tone: "teal" }, () => HUE.teal)
    .with({ tone: "warn" }, () => HUE.warn)
    .with({ bit: 1 }, () => HUE.gold)
    .otherwise(() => HUE.zero);
  const bitTextFill = bit === 1 || tone !== "plain" ? HUE.night : HUE.ink;
  return (
    <g opacity={round(opacity, 2)}>
      <rect x={x} y={y} width={w} height={26} rx={6} fill={fill} />
      <text x={x + w / 2} y={y + 18} textAnchor="middle" fill={bitTextFill} fontSize="16" fontWeight="bold">{bit}</text>
    </g>
  );
}

/** How bright a cannon is `d` frames after it fired (a quick flash fading over 14 frames). */
export const pulse = (d: number) => (d >= 0 && d < 14 ? 1 - d / 14 : 0);
