import { map, some } from "lodash-es";
import { match, P } from "ts-pattern";
import { canonical, valueOf } from "./builds";
import { showDecimal, showDigits, showFrac, showInt, type Q } from "./numbers";
import { cutHas, decimalBelow, rootText } from "./realcheck";
import { needsTranslation, type Core } from "./rules";
import type { BankId, Build, Labels, Rep, Spec, Stop } from "./types";

/** Turns records, stops and phases into in-world Unicode text. */

/** Fills `{key}` placeholders; unknown keys (and set braces) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A record as its bank writes it (or only the number, in the number-only view). */
export function repText(labels: Labels, build: Build, rep: Rep, plain: boolean) {
  if (plain) return build === "decimal" ? showDecimal(valueOf(build, rep), 1) : showFrac(valueOf(build, rep));
  return match(build)
    .with(P.union("slip", "slipAlt"), () => fill(labels.slipText, { a: rep[0], b: rep[1] }))
    .with("frac", () => fill(labels.fracText, { p: showInt(rep[0]), q: rep[1] }))
    .with("cut", () => fill(labels.cutText, { x: showFrac(rep) }))
    .with("decimal", () => showDecimal(rep, 1))
    .with(P.union("signed", "lowest"), () => showFrac(rep))
    .exhaustive();
}

/** The second line beside a raft: its pair as a set (rival pairs), or its verdict on the real. */
export function subText(labels: Labels, spec: Spec, bank: BankId, core: Core): string | null {
  const build = spec[bank].build;
  const rep = core.reps[bank];
  const s = spec.square ?? 2;
  return match(build)
    .with(P.union("slip", "slipAlt"), (b) => {
      if (!spec.showSets || core.plain) return null;
      return fill(b === "slip" ? labels.pairSet : labels.pairSetAlt, { a: rep[0], b: rep[1] });
    })
    .with("cut", () => fill(cutHas(s, rep) ? labels.cutIn : labels.cutOut, { s }))
    .with("decimal", () => fill(decimalBelow(s, rep) ? labels.decBelow : labels.decAbove, { root: rootText(s) }))
    .otherwise(() => null);
}

/** A bank's goal sign for a stop (null: every stop is done). */
export function goalText(labels: Labels, spec: Spec, bank: BankId, stop: Stop | undefined, plain: boolean) {
  if (!stop) return labels.goalDone;
  if (stop.kind === "best") return fill(labels.goalBest, { unit: showDigits(1, stop.exp), s: spec.square ?? 2 });
  const build = spec[bank].build;
  const rep = stop[bank] ?? canonical(build, stop.value as Q);
  return fill(labels.goal[stop.kind], { rep: repText(labels, build, rep, plain) });
}

export const hasPempek = (spec: Spec) => some(spec.moves, (m) => m.op === "pempek");
export const pempekN = (spec: Spec) => spec.moves.reduce((n, m) => (m.op === "pempek" ? m.n : n), 0);

export interface PlaqueItem {
  id: string;
  text: string;
  tone: "lever" | "tool" | "answer" | "question";
}

/** The plaques of a phase: phase 0 is the route, phase i > 0 is question i − 1. */
export function plaquesOf(labels: Labels, spec: Spec, phase: number): PlaqueItem[] {
  if (phase > 0) {
    const ask = spec.asks?.[phase - 1];
    if (!ask) return [];
    return [{ id: "repeat", text: fill(labels.repeatPlaque, { sign: ask.sign }), tone: "question" as const }, ...map(ask.options, (o, j) => ({ id: `ask:${j}`, text: o, tone: "answer" as const }))];
  }
  const n = pempekN(spec);
  return [
    ...map(spec.moves, (m, i) => ({ id: `move:${i}`, text: m.sign, tone: m.op === "ringkas" ? ("tool" as const) : ("lever" as const) })),
    ...(hasPempek(spec) && needsTranslation(spec).length > 0 ? [{ id: "tr", text: fill(labels.translatePlaque, { n }), tone: "tool" as const }] : []),
    ...(spec.forget ? [{ id: "forget", text: labels.forgetPlaque, tone: "tool" as const }] : []),
    ...(some(spec.stops, (s) => s.kind === "best") ? [{ id: "claim", text: labels.claimPlaque, tone: "tool" as const }] : []),
  ];
}

/** Every phase's plaques (for the layout). */
export const allPhases = (labels: Labels, spec: Spec) => map([0, ...map(spec.asks ?? [], (_, i) => i + 1)], (p) => plaquesOf(labels, spec, p));
