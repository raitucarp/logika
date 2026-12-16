import { find, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { fmt as fmtQ, parse, type Q } from "./rat";
import type { Fmt, Labels, Step, Str } from "./types";

/** Turns numbers, strings and steps into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A pitch as written on the frame: "3/2", "1,414", "−1/4". */
export const num = (labels: Labels, a: Q, style: Fmt = "frac") => fmtQ(a, { style, mark: labels.decimalMark, maxPlaces: 8 });

/** The same, for toasts (KaTeX-free Unicode reads fine inside sentences). */
export const numOf = (labels: Labels, text: string, style: Fmt = "frac") => num(labels, parse(text), style);

export const styleOf = (step: Step): Fmt => step.fmt ?? (step.kind === "digits" ? "dec" : "frac");

export interface PlaqueItem {
  id: string;
  text: string;
  /** Start a new row before this plaque. */
  brk?: boolean;
}

const strPlaques = (prefix: string, strings: Str[], brk = false): PlaqueItem[] =>
  map(strings, (s, i) => ({ id: `${prefix}:${s.id}`, text: s.name, brk: brk && i === 0 }));

/** The plaques of a step, in order, with the id each click reports. */
export function plaquesOf(labels: Labels, step: Step): PlaqueItem[] {
  return match(step)
    .with({ kind: "settle" }, (s) => [
      { id: "turn", text: labels.plaqueTurn },
      { id: "listen", text: labels.plaqueListen },
      ...(s.claim ? [{ id: "never", text: labels.plaqueNever }] : []),
    ])
    .with({ kind: "digits" }, () => [...times(10, (d) => ({ id: `d${d}`, text: String(d) })), { id: "lock", text: labels.plaqueLock }])
    .with({ kind: "pair" }, (s) => [...strPlaques("L", s.left), ...strPlaques("R", s.right, true), { id: "join", text: labels.plaqueJoin }])
    .with({ kind: "mix" }, (s) => [...strPlaques("S", s.strings), { id: "listen", text: s.op === "add" ? labels.plaqueAdd : labels.plaqueMul }])
    .with({ kind: "sign" }, () => [
      { id: "neg", text: labels.signNeg },
      { id: "zero", text: labels.signZero },
      { id: "pos", text: labels.signPos },
    ])
    .with({ kind: "order" }, (s) => strPlaques("S", s.strings))
    .with({ kind: "bisect" }, () => [
      { id: "down", text: labels.plaqueDown },
      { id: "up", text: labels.plaqueUp },
      { id: "meet", text: labels.plaqueMeet },
    ])
    .exhaustive();
}

/** Every string a step names, by id. */
export const stringsOf = (step: Step): Str[] =>
  match(step)
    .with({ kind: "pair" }, (s) => [...s.left, ...s.right])
    .with({ kind: "mix" }, { kind: "sign" }, { kind: "order" }, (s) => s.strings)
    .otherwise(() => []);

export const strById = (step: Step, id: string | null) => (id === null ? undefined : find(stringsOf(step), (s) => s.id === id));

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, step: Step) {
  const general = match(step)
    .with({ kind: "settle" }, (s) => fill(s.claim ? labels.introSettleClaim : labels.introSettle, { eps: numOf(labels, s.eps) }))
    .with({ kind: "digits" }, (s) => fill(labels.introDigits, { r: s.r }))
    .with({ kind: "pair" }, () => labels.introPair)
    .with({ kind: "mix" }, (s) => fill(s.op === "add" ? labels.introAdd : labels.introMul, { target: numOf(labels, s.target) }))
    .with({ kind: "sign" }, () => labels.introSign)
    .with({ kind: "order" }, () => labels.introOrder)
    .with({ kind: "bisect" }, (s) => fill(labels.introBisect, { eps: numOf(labels, s.eps) }))
    .exhaustive();
  return step.say ? `${step.say} ${general}` : general;
}
