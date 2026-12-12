import { every, find, includes, replace, reduce, repeat, some, sortBy, toPairs, uniq } from "lodash-es";
import { match, P } from "ts-pattern";
import type { NumberClass, NumberDomain, TowerSpec, UnitKind } from "./types";

/** Pure rules of Benteng Bilangan: which tower's set contains which wanderer. */

export interface UnitLike {
  kind: UnitKind;
  label: string;
}

export interface NumberInfo {
  cls: NumberClass;
  /** Simplified value when the written form hides it (√9 → "3", 4/2 → "2"), else null. */
  value: string | null;
}

export const EMPTY_WORD = "Λ";
const MINUS = /^[-−]/;

const formatInt = (n: number) => (n < 0 ? `−${-n}` : String(n));

const intClass = (n: number): NumberClass =>
  match(Math.sign(n))
    .with(0, () => "zero" as const)
    .with(1, () => "pos" as const)
    .otherwise(() => "neg" as const);

const asInt = (n: number, hidden: boolean): NumberInfo => ({ cls: intClass(n), value: hidden ? formatInt(n) : null });

const fromRatio = (n: number, hidden: boolean): NumberInfo =>
  Number.isInteger(n) ? asInt(n, hidden) : { cls: "frac", value: null };

/** Classify a written number: "7", "−3", "1/2", "0,75", "√2", "√9", "π". */
export function parseNumber(raw: string): NumberInfo {
  const sign = MINUS.test(raw) ? -1 : 1;
  const body = raw.replace(MINUS, "");
  return match(body)
    .when((b) => b.includes("π"), () => ({ cls: "irr" as const, value: null }))
    .when(
      (b) => b.startsWith("√"),
      (b) => {
        const root = Math.sqrt(Number(b.slice(1)));
        return Number.isInteger(root) ? asInt(sign * root, true) : { cls: "irr" as const, value: null };
      }
    )
    .when(
      (b) => b.includes("/"),
      (b) => {
        const [top, bottom] = b.split("/").map(Number);
        return fromRatio((sign * top) / bottom, true);
      }
    )
    .otherwise((b) => fromRatio(sign * Number(b.replace(",", ".")), b.includes(",")));
}

const DOMAIN_CLASSES: Record<NumberDomain, NumberClass[]> = {
  Zpos: ["pos"],
  N: ["zero", "pos"],
  Z: ["zero", "pos", "neg"],
  Q: ["zero", "pos", "neg", "frac"],
  R: ["zero", "pos", "neg", "frac", "irr"],
};

export const wordLetters = (word: string) => (word === EMPTY_WORD ? [] : [...word]);

/** Letters an infinite sequence uses: "01" → [0, 1]; "?01" (random) → [0, 1]. */
export const streamLetters = (pattern: string) => uniq([...pattern.replace(/^\?/, "")]);

/** Display of an infinite sequence: its first beads and an ellipsis that never closes. */
export const streamPreview = (pattern: string, beads: string[]) =>
  `${pattern.startsWith("?") ? beads.slice(0, 6).join("") : repeat(pattern, 6).slice(0, 6)}…`;

const fitsAlphabet = (letters: string[], alphabet: string) => every(letters, (c) => alphabet.includes(c));

/** Does the tower's set contain the wanderer? (Λ belongs to every A*.) */
export function accepts(tower: TowerSpec, unit: UnitLike): boolean {
  return match(tower)
    .with({ kind: "number" }, (t) => unit.kind === "number" && includes(DOMAIN_CLASSES[t.domain], parseNumber(unit.label).cls))
    .with({ kind: "word" }, (t) => {
      const letters = wordLetters(unit.label);
      return unit.kind === "word" && fitsAlphabet(letters, t.alphabet) && letters.length <= (t.maxLen ?? Infinity);
    })
    .with({ kind: "stream" }, (t) => unit.kind === "stream" && fitsAlphabet(streamLetters(unit.label), t.alphabet))
    .exhaustive();
}

export type LeakReason =
  | { key: "leakUnguarded" | "leakOverwhelmed" | "leakBusy" | "leakKind" | "leakFinite" | "leakWordInNet"; glyph: string }
  | { key: "leakZero" | "leakNeg" | "leakFrac" | "leakIrr"; glyph: string }
  | { key: "leakLetter" | "leakStreamLetter"; glyph: string; letter: string }
  | { key: "leakLong"; glyph: string; len: number; max: number };

const CLASS_KEY = { zero: "leakZero", pos: "leakKind", neg: "leakNeg", frac: "leakFrac", irr: "leakIrr" } as const;

/** Why a refusing tower could not touch the wanderer — the concept behind the mistake. */
function refusal(tower: TowerSpec, unit: UnitLike): LeakReason {
  const glyph = tower.glyph;
  const stray = (letters: string[], alphabet: string) => find(letters, (c) => !alphabet.includes(c)) ?? "";
  return match([tower, unit.kind] as const)
    .with([{ kind: "number" }, "number"], () => ({ key: CLASS_KEY[parseNumber(unit.label).cls], glyph }))
    .with([{ kind: "word" }, "word"], ([t]) => {
      const letters = wordLetters(unit.label);
      const letter = stray(letters, t.alphabet);
      return letter
        ? { key: "leakLetter" as const, glyph, letter }
        : { key: "leakLong" as const, glyph, len: letters.length, max: t.maxLen ?? 0 };
    })
    .with([{ kind: "word" }, "stream"], () => ({ key: "leakFinite" as const, glyph }))
    .with([{ kind: "stream" }, "word"], () => ({ key: "leakWordInNet" as const, glyph }))
    .with([{ kind: "stream" }, "stream"], ([t]) => ({
      key: "leakStreamLetter" as const,
      glyph,
      letter: stray(streamLetters(unit.label), t.alphabet),
    }))
    .with([P._, P._], () => ({ key: "leakKind" as const, glyph }))
    .exhaustive();
}

/** Same family first (number ↔ number), then strings ↔ sequences, then the rest. */
const kinship = (tower: TowerSpec, unit: UnitLike) =>
  match({ same: tower.kind === unit.kind, strings: tower.kind !== "number" && unit.kind !== "number" })
    .with({ same: true }, () => 0)
    .with({ strings: true }, () => 1)
    .otherwise(() => 2);

/** Explain a leak from the towers that saw the wanderer pass. */
export function explainLeak(unit: UnitLike, seen: TowerSpec[]): LeakReason {
  const welcoming = find(seen, (t) => accepts(t, unit));
  return match({ first: sortBy(seen, (t) => kinship(t, unit))[0], welcoming })
    .with({ first: undefined }, () => ({ key: "leakUnguarded" as const, glyph: "" }))
    .with({ welcoming: P.nonNullable }, ({ welcoming: t }) => ({
      key: unit.kind === "stream" ? ("leakBusy" as const) : ("leakOverwhelmed" as const),
      glyph: t.glyph,
    }))
    .otherwise(({ first }) => refusal(first, unit));
}

/** Fill "{name}" placeholders of a wording template. */
export const fill = (template: string, params: Record<string, string | number>) =>
  reduce(toPairs(params), (text, [k, v]) => replace(text, new RegExp(`\\{${k}\\}`, "g"), String(v)), template);

/** One star for winning, one for keeping every life, one for thrift. */
export const starsFor = (livesLost: number, coins: number, starCoins: number) =>
  (1 + (livesLost === 0 ? 1 : 0) + (coins >= starCoins ? 1 : 0)) as 1 | 2 | 3;

export const anyAccepts = (towers: TowerSpec[], unit: UnitLike) => some(towers, (t) => accepts(t, unit));
