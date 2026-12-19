import { map, some } from "lodash-es";
import { match, P } from "ts-pattern";
import { canonical, valueOf } from "./builds";
import { showDecimal, showDigits, showFrac, showInt } from "./numbers";
import { cutHas, decimalBelow, rootText } from "./realcheck";
import { needsTranslation, type Core } from "./rules";
import type { BankId, Build, Labels, Rep, Spec, Stop } from "./types";

/** Turns records, stops and phases into in-world Unicode text. */

/** Fills `{key}` placeholders; unknown keys (and set braces) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A record as its bank writes it (or only the number, in the number-only view). */
export function repText(labels: Labels, build: Build, rep: Rep, isPlain: boolean) {
  const { slipText, fracText, cutText } = labels;
  if (isPlain) return build === "decimal" ? showDecimal(valueOf(build, rep), 1) : showFrac(valueOf(build, rep));
  return match(build)
    .with(P.union("slip", "slipAlt"), () => fill(slipText, { a: rep[0], b: rep[1] }))
    .with("frac", () => fill(fracText, { p: showInt(rep[0]), q: rep[1] }))
    .with("cut", () => fill(cutText, { x: showFrac(rep) }))
    .with("decimal", () => showDecimal(rep, 1))
    .with(P.union("signed", "lowest"), () => showFrac(rep))
    .exhaustive();
}

/** The second line beside a raft: its pair as a set (rival pairs), or its verdict on the real. */
export function subText(labels: Labels, spec: Spec, bank: BankId, core: Core): string | null {
  const { reps, isPlain: isCurrentlyPlain } = core;
  const { pairSet, pairSetAlt, cutIn, cutOut, decBelow, decAbove } = labels;
  const build = spec[bank].build;
  const rep = reps[bank];
  const square = spec.square ?? 2;
  return match(build)
    .with(P.union("slip", "slipAlt"), (b) => {
      if (!spec.showSets || isCurrentlyPlain) return null;
      return fill(b === "slip" ? pairSet : pairSetAlt, { a: rep[0], b: rep[1] });
    })
    .with("cut", () => fill(cutHas(square, rep) ? cutIn : cutOut, { s: square }))
    .with("decimal", () => fill(decimalBelow(square, rep) ? decBelow : decAbove, { root: rootText(square) }))
    .otherwise(() => null);
}

/** A bank's goal sign for a stop (null: every stop is done). */
export function goalText(labels: Labels, spec: Spec, bank: BankId, stop: Stop | undefined, isPlain: boolean) {
  const { goalDone, goalBest } = labels;
  if (!stop) return goalDone;
  if (stop.kind === "best") return fill(goalBest, { unit: showDigits(1, stop.exp), s: spec.square ?? 2 });
  const build = spec[bank].build;
  const rep = stop[bank] ?? canonical(build, stop.value);
  return fill(labels.goal[stop.kind], { rep: repText(labels, build, rep, isPlain) });
}

export const hasPempek = (spec: Spec) => some(spec.moves, (move) => move.op === "pempek");
export const pempekN = (spec: Spec) => spec.moves.reduce((move, moveSpec) => (moveSpec.op === "pempek" ? moveSpec.n : move), 0);

export interface PlaqueItem {
  readonly id: string;
  readonly text: string;
  readonly tone: "lever" | "tool" | "answer" | "question";
}

/** The plaques of a phase: phase 0 is the route, phase i > 0 is question i − 1. */
export function plaquesOf(labels: Labels, spec: Spec, phase: number): PlaqueItem[] {
  const { asks, forget, stops } = spec;
  const { repeatPlaque, translatePlaque, forgetPlaque, claimPlaque } = labels;
  if (phase > 0) {
    const ask = asks?.[phase - 1];
    if (!ask) return [];
    return [{ id: "repeat", text: fill(repeatPlaque, { sign: ask.sign }), tone: "question" as const }, ...map(ask.options, (option, index) => ({ id: `ask:${index}`, text: option, tone: "answer" as const }))];
  }
  const n = pempekN(spec);
  return [
    ...map(spec.moves, (move, index) => ({ id: `move:${index}`, text: move.sign, tone: move.op === "ringkas" ? ("tool" as const) : ("lever" as const) })),
    ...(hasPempek(spec) && needsTranslation(spec).length > 0 ? [{ id: "tr", text: fill(translatePlaque, { n }), tone: "tool" as const }] : []),
    ...(forget ? [{ id: "forget", text: forgetPlaque, tone: "tool" as const }] : []),
    ...(some(stops, ({ kind }) => kind === "best") ? [{ id: "claim", text: claimPlaque, tone: "tool" as const }] : []),
  ];
}

/** Every phase's plaques (for the layout). */
export const allPhases = (labels: Labels, spec: Spec) => map([0, ...map(spec.asks ?? [], (_, index) => index + 1)], (p) => plaquesOf(labels, spec, p));
