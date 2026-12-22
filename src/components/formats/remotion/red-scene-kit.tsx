"use client";

import React from "react";
import { constant, join, map, round, split, toNumber, trim } from "lodash-es";
import { match } from "ts-pattern";
import type { RedSetKind, RedSetRule } from "@/data/schema/reduction-lab";
import type { Bit } from "../labs/red-math";
import type { StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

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
  const [head, argument = ""] = map(split(raw, ":"), trim);
  const whenMultiples = (kind: "multiples") => ({ kind, k: toNumber(argument) || 1 });
  const whenFinite = (kind: "finite") => ({ kind, members: argument ? map(split(argument, "-"), toNumber) : [] });
  const whenPeriodic = (kind: "periodic") => ({ kind, period: argument || "0" });
  const otherwiseNamedSet = () => ({ kind: head as RedSetKind });
  return match(head)
    .with("multiples", whenMultiples)
    .with("finite", whenFinite)
    .with("periodic", whenPeriodic)
    .otherwise(otherwiseNamedSet);
}

/** The running example from the stage labels: Iman's list of sets and the pattern Kak Ros reads back. */
export function exampleOf(labels: StageLabels) {
  const list = map(split(labels.list ?? "all,evens,empty,squares,primes,odds", ","), parseRule);
  return { list, names: map(split(labels.listNames ?? "", ","), trim), readPeriod: labels.readPeriod ?? "1100" };
}

const SUBS = "₀₁₂₃₄₅₆₇₈₉";

const toSubscriptDigit = (digit: string) => SUBS[toNumber(digit)];
/** Z with a subscript index, e.g. Z₃. */
export const zName = (setIndex: number) => `Z${join(map(String(setIndex), toSubscriptDigit), "")}`;

/** A plain-text set listing for the stage, e.g. {1, 3, 4, …}. */
export const plainSet = (members: number[], hasMore: boolean) =>
  members.length === 0 && !hasMore ? "∅" : `{${join(members, ", ")}${hasMore ? ", …" : ""}}`;

const CANNON_SVG = {
  blast: { fill: "none", stroke: HUE.gold, strokeWidth: "2" },
  smoke: { fill: "#D8DDE6" },
  log: { width: 30, height: 14, rx: 6, fill: HUE.log, strokeWidth: "2" },
  band: { width: 3, height: 14, fill: HUE.band },
  numberText: { textAnchor: "middle", fontSize: "14", fontWeight: "bold" },
} as const;

interface CannonSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cannonNumber: number;
  readonly fire: number;
}

/** One log cannon seen from the bank, pointing up over the river; `fire` (0 … 1) is the light, smoke and sound ring of a blast. */
export function CannonSvg({ x, y, cannonNumber, fire }: CannonSvgProps) {
  const blast = { cx: x + 10, cy: y - 22, r: round(8 + (1 - fire) * 18, 2), opacity: round(fire * 0.8, 2) };
  const blastRing = fire > 0 ? <Drawing.Circle {...blast} {...CANNON_SVG.blast} /> : null;
  const blaze = { cx: x + 10, cy: y - 22, r: round(6 + fire * 6, 2), opacity: round(fire, 2) };
  const flame = fire > 0 ? <Drawing.Circle {...blaze} fill={HUE.fire} /> : null;
  const smoke = { cx: x + 16, cy: y - 36 + fire * 8, r: round(5 + (1 - fire) * 6, 2), opacity: round(fire * 0.5, 2) };
  const smokePuff = fire > 0 ? <Drawing.Circle {...smoke} {...CANNON_SVG.smoke} /> : null;
  const muzzleStroke = fire > 0 ? HUE.fire : "#4A3A2A";
  const numberFill = fire > 0 ? HUE.gold : HUE.muted;
  const barrelTransform = `rotate(-28 ${x} ${y})`;
  const log = { x: x - 14, y: y - 7 };
  const backBand = { x: x - 4, y: y - 7 };
  const frontBand = { x: x + 7, y: y - 7 };
  const numberTextY = y + 24;
  return (
    <Drawing.Group>
      {blastRing}
      {flame}
      {smokePuff}
      <Drawing.Group transform={barrelTransform}>
        <Drawing.Rectangle {...log} {...CANNON_SVG.log} stroke={muzzleStroke} />
        <Drawing.Rectangle {...backBand} {...CANNON_SVG.band} />
        <Drawing.Rectangle {...frontBand} {...CANNON_SVG.band} />
      </Drawing.Group>
      <Drawing.Text x={x} y={numberTextY} {...CANNON_SVG.numberText} fill={numberFill}>
        {cannonNumber}
      </Drawing.Text>
    </Drawing.Group>
  );
}

const BIT_SVG = {
  box: { height: 26, rx: 6 },
  bitText: { textAnchor: "middle", fontSize: "16", fontWeight: "bold" },
} as const;

interface BitSvgProps {
  readonly x: number;
  readonly y: number;
  readonly bit: Bit;
  readonly tone?: "plain" | "teal" | "warn";
  readonly opacity?: number;
  readonly width?: number;
}

/** One place of a pattern: a 0 or 1 in a little cell, its tone telling what it is. */
export function BitSvg({ x, y, bit, tone = "plain", opacity = 1, width = 36 }: BitSvgProps) {
  const fill = match({ tone, bit })
    .with({ tone: "teal" }, constant(HUE.teal))
    .with({ tone: "warn" }, constant(HUE.warn))
    .with({ bit: 1 }, constant(HUE.gold))
    .otherwise(constant(HUE.zero));
  const bitTextFill = bit === 1 || tone !== "plain" ? HUE.night : HUE.ink;
  const placeOpacity = round(opacity, 2);
  const bitText = { x: x + width / 2, y: y + 18 };
  return (
    <Drawing.Group opacity={placeOpacity}>
      <Drawing.Rectangle x={x} y={y} width={width} {...BIT_SVG.box} fill={fill} />
      <Drawing.Text {...bitText} {...BIT_SVG.bitText} fill={bitTextFill}>
        {bit}
      </Drawing.Text>
    </Drawing.Group>
  );
}

/** How bright a cannon is `d` frames after it fired (a quick flash fading over 14 frames). */
export const pulse = (elapsedFrames: number) => (elapsedFrames >= 0 && elapsedFrames < 14 ? 1 - elapsedFrames / 14 : 0);
