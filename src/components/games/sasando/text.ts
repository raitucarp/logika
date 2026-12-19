import { find, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { fmt as fmtQ, parse, type Q } from "./rat";
import type { Fmt, Labels, Step, Str } from "./types";

/** Turns numbers, strings and steps into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** A pitch as written on the frame: "3/2", "1,414", "−1/4". */
export const num = ({ decimalMark }: Labels, rational: Q, style: Fmt = "frac") => fmtQ(rational, { style, mark: decimalMark, maxPlaces: 8 });

/** The same, for toasts (KaTeX-free Unicode reads fine inside sentences). */
export const numOf = (labels: Labels, text: string, style: Fmt = "frac") => num(labels, parse(text), style);

export const styleOf = ({ fmt, kind }: Step): Fmt => fmt ?? (kind === "digits" ? "dec" : "frac");

export interface PlaqueItem {
  readonly id: string;
  readonly text: string;
  /** Start a new row before this plaque. */
  readonly isBreak?: boolean;
}

const strPlaques = (prefix: string, strings: Str[], isBreak = false): PlaqueItem[] =>
  map(strings, ({ id, name }, index) => ({ id: `${prefix}:${id}`, text: name, isBreak: isBreak && index === 0 }));

/** The plaques of a step, in order, with the id each click reports. */
export function plaquesOf(labels: Labels, step: Step): PlaqueItem[] {
  const { plaqueTurn, plaqueListen, plaqueNever, plaqueLock, plaqueJoin, plaqueAdd, plaqueMul, signNeg, signZero, signPos, plaqueDown, plaqueUp, plaqueMeet } = labels;
  return match(step)
    .with({ kind: "settle" }, ({ claim }) => [
      { id: "turn", text: plaqueTurn },
      { id: "listen", text: plaqueListen },
      ...(claim ? [{ id: "never", text: plaqueNever }] : []),
    ])
    .with({ kind: "digits" }, () => [...times(10, (d) => ({ id: `d${d}`, text: String(d) })), { id: "lock", text: plaqueLock }])
    .with({ kind: "pair" }, ({ left, right }) => [...strPlaques("L", left), ...strPlaques("R", right, true), { id: "join", text: plaqueJoin }])
    .with({ kind: "mix" }, ({ strings, op }) => [...strPlaques("S", strings), { id: "listen", text: op === "add" ? plaqueAdd : plaqueMul }])
    .with({ kind: "sign" }, () => [
      { id: "neg", text: signNeg },
      { id: "zero", text: signZero },
      { id: "pos", text: signPos },
    ])
    .with({ kind: "order" }, ({ strings }) => strPlaques("S", strings))
    .with({ kind: "bisect" }, () => [
      { id: "down", text: plaqueDown },
      { id: "up", text: plaqueUp },
      { id: "meet", text: plaqueMeet },
    ])
    .exhaustive();
}

/** Every string a step names, by id. */
export const stringsOf = (step: Step): Str[] =>
  match(step)
    .with({ kind: "pair" }, ({ left, right }) => [...left, ...right])
    .with({ kind: "mix" }, { kind: "sign" }, { kind: "order" }, ({ strings }) => strings)
    .otherwise(() => []);

export const strById = (step: Step, id: string | null) => (id === null ? undefined : find(stringsOf(step), (string) => string.id === id));

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, step: Step) {
  const { introSettleClaim, introSettle, introDigits, introPair, introAdd, introMul, introSign, introOrder, introBisect } = labels;
  const general = match(step)
    .with({ kind: "settle" }, ({ claim, eps }) => fill(claim ? introSettleClaim : introSettle, { eps: numOf(labels, eps) }))
    .with({ kind: "digits" }, ({ r }) => fill(introDigits, { r }))
    .with({ kind: "pair" }, () => introPair)
    .with({ kind: "mix" }, ({ op, target }) => fill(op === "add" ? introAdd : introMul, { target: numOf(labels, target) }))
    .with({ kind: "sign" }, () => introSign)
    .with({ kind: "order" }, () => introOrder)
    .with({ kind: "bisect" }, ({ eps }) => fill(introBisect, { eps: numOf(labels, eps) }))
    .exhaustive();
  return step.say ? `${step.say} ${general}` : general;
}
