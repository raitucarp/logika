import { join, map, sortBy, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { ClueSpec, FishKind, Labels, Spec } from "./types";
import { valuesOf, type Cell } from "./rules";

/** Writes crossings and clues twice: Unicode for in-world signs, KaTeX for toasts. */

interface Style {
  readonly lt: string;
  readonly rt: string;
  readonly lb: string;
  readonly rb: string;
  readonly hole: string;
  readonly dot: string;
  readonly quote: (word: string) => string;
}

export const UNI: Style = { lt: "⟨", rt: "⟩", lb: "{", rb: "}", hole: "?", dot: "·", quote: (w) => `“${w}”` };
export const TEX: Style = {
  lt: "\\langle ",
  rt: " \\rangle",
  lb: "\\{",
  rb: "\\}",
  hole: "\\,?\\,",
  dot: "\\cdot",
  quote: (w) => `\\text{“${w}”}`,
};

export const tuple = ({ lt, rt }: Style, parts: string[]) => `${lt}${join(parts, ", ")}${rt}`;
/** A set lists each member once, so {2, 2} is written {2} and {{a}, {a, a}} is {{a}}. */
export const setOf = ({ lb, rb }: Style, parts: string[]) => `${lb}${join(uniq(parts), ", ")}${rb}`;

/** The crossing ⟨a, b⟩ (or ⟨a, b, c⟩). */
export const pairText = (style: Style, spec: Spec, cell: Cell) => tuple(style, valuesOf(spec, cell));
/** A sweep line: the last coordinate left open, ⟨a, ·⟩. */
export const lineText = (style: Style, spec: Spec, cell: Cell) => tuple(style, [...take(valuesOf(spec, cell), cell.length - 1), style.dot]);

const wk = (style: Style, a: string, b: string, shouldFlip?: boolean) =>
  shouldFlip ? setOf(style, [setOf(style, [b, a]), setOf(style, [a])]) : setOf(style, [setOf(style, [a]), setOf(style, [a, b])]);

/** How the board writes a clue in its form. */
export function clueText(style: Style, spec: Spec, clue: ClueSpec) {
  const { at, hide, flip } = clue;
  const { hole, quote } = style;
  const vals = at;
  const shown = map(vals, (val, index) => (index === hide ? hole : val));
  const isDeep = vals.length === 3;
  const wrap = (inner: string) => (isDeep ? tuple(style, [inner, vals[2]]) : inner);
  return match(clue.clue)
    .with("pair", () => tuple(style, shown))
    .with("word", () => quote(join(map(shown, (v) => (v === hole ? "?" : v)), "")))
    .with("nested", "partial", () => (isDeep ? tuple(style, [tuple(style, take(shown, 2)), shown[2]]) : tuple(style, shown)))
    .with("set", () => wrap(setOf(style, sortBy([vals[0], vals[1]]))))
    .with("wk", () => wrap(wk(style, vals[0], vals[1], flip)))
    .exhaustive();
}

/** The two crossings an unordered note could mean, in a fixed order that does not give the answer away. */
export const setCandidates = (style: Style, { at }: ClueSpec) => {
  const [a, b, ...rest] = at;
  const [lo, hi] = sortBy([a, b]);
  return { p1: tuple(style, [lo, hi, ...rest]), p2: tuple(style, [hi, lo, ...rest]) };
};

/** A set note with one value, {2, 2} = {2}: only one crossing fits. */
const singleSet = (clue?: ClueSpec) => clue?.clue === "set" && clue.at[0] === clue.at[1];

export const fishName = (fish: FishKind, { fishKerapu, fishTongkol, fishKakap, fishBandeng, fishCakalang, fishTenggiri }: Labels) =>
  match(fish)
    .with("kerapu", () => fishKerapu)
    .with("tongkol", () => fishTongkol)
    .with("kakap", () => fishKakap)
    .with("bandeng", () => fishBandeng)
    .with("cakalang", () => fishCakalang)
    .with("tenggiri", () => fishTenggiri)
    .exhaustive();

export const axisLetters = ({ axisLetter1, axisLetter2, axisLetter3 }: Labels) => [axisLetter1, axisLetter2, axisLetter3];

/** Ripple reading, e.g. "T1 · B0" or "T1 · B0 · K2". */
export const readoutText = (counts: number[], labels: Labels) =>
  join(map(counts, (count, d) => `${axisLetters(labels)[d]}${count}`), " · ");

/** Size of the whole product as KaTeX: "2 \\cdot 3" or "2^{3}" when every factor is the same set. */
export const sizeFormula = ({ names, axes }: Spec) =>
  uniq(names).length === 1 && axes.length > 1
    ? `${axes[0].length}^{${axes.length}}`
    : join(map(axes, (axis) => axis.length), " \\cdot ");

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** Longer explanation of a clue's form (shown when the player hovers the board line). */
export function clueNote(spec: Spec, clue: ClueSpec, labels: Labels) {
  const { notePair3, notePair, noteSetSame, noteSet, noteWk, notePartial, noteNested, noteWord } = labels;
  const vars = { clue: clueText(TEX, spec, clue), ...setCandidates(TEX, clue) };
  const template = match(clue.clue)
    .with("pair", () => (clue.at.length === 3 ? notePair3 : notePair))
    .with("set", () => (singleSet(clue) ? noteSetSame : noteSet))
    .with("wk", () => noteWk)
    .with("partial", () => notePartial)
    .with("nested", () => noteNested)
    .with("word", () => noteWord)
    .exhaustive();
  return fill(template, vars);
}

/** Toast after a catch, worded by the clue's form so each catch re-teaches its idea. */
export function catchText(spec: Spec, clue: ClueSpec | undefined, fish: string, cell: Cell, labels: Labels) {
  const { catchSetSame, catchSet, catchWk, catchPartial, catchNested, catchWord, catchPair } = labels;
  const vars = { fish, pair: pairText(TEX, spec, cell), clue: clue ? clueText(TEX, spec, clue) : "", first: valuesOf(spec, cell)[0] };
  const template = match(clue?.clue)
    .with("set", () => (singleSet(clue) ? catchSetSame : catchSet))
    .with("wk", () => catchWk)
    .with("partial", () => catchPartial)
    .with("nested", () => catchNested)
    .with("word", () => catchWord)
    .otherwise(() => catchPair);
  return fill(template, vars);
}
