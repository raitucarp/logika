import { join, map, sortBy, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { ClueSpec, FishKind, Labels, Spec } from "./types";
import { valuesOf, type Cell } from "./rules";

/** Writes crossings and clues twice: Unicode for in-world signs, KaTeX for toasts. */

interface Style {
  lt: string;
  rt: string;
  lb: string;
  rb: string;
  hole: string;
  dot: string;
  quote: (word: string) => string;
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

export const tuple = (st: Style, parts: string[]) => `${st.lt}${join(parts, ", ")}${st.rt}`;
/** A set lists each member once, so {2, 2} is written {2} and {{a}, {a, a}} is {{a}}. */
export const setOf = (st: Style, parts: string[]) => `${st.lb}${join(uniq(parts), ", ")}${st.rb}`;

/** The crossing ⟨a, b⟩ (or ⟨a, b, c⟩). */
export const pairText = (st: Style, spec: Spec, c: Cell) => tuple(st, valuesOf(spec, c));
/** A sweep line: the last coordinate left open, ⟨a, ·⟩. */
export const lineText = (st: Style, spec: Spec, c: Cell) => tuple(st, [...take(valuesOf(spec, c), c.length - 1), st.dot]);

const wk = (st: Style, a: string, b: string, flip?: boolean) =>
  flip ? setOf(st, [setOf(st, [b, a]), setOf(st, [a])]) : setOf(st, [setOf(st, [a]), setOf(st, [a, b])]);

/** How the board writes a clue in its form. */
export function clueText(st: Style, spec: Spec, clue: ClueSpec) {
  const vals = clue.at;
  const shown = map(vals, (v, i) => (i === clue.hide ? st.hole : v));
  const deep = vals.length === 3;
  const wrap = (inner: string) => (deep ? tuple(st, [inner, vals[2]]) : inner);
  return match(clue.clue)
    .with("pair", () => tuple(st, shown))
    .with("word", () => st.quote(join(map(shown, (v) => (v === st.hole ? "?" : v)), "")))
    .with("nested", "partial", () => (deep ? tuple(st, [tuple(st, take(shown, 2)), shown[2]]) : tuple(st, shown)))
    .with("set", () => wrap(setOf(st, sortBy([vals[0], vals[1]]))))
    .with("wk", () => wrap(wk(st, vals[0], vals[1], clue.flip)))
    .exhaustive();
}

/** The two crossings an unordered note could mean, in a fixed order that does not give the answer away. */
export const setCandidates = (st: Style, clue: ClueSpec) => {
  const [a, b, ...rest] = clue.at;
  const [lo, hi] = sortBy([a, b]);
  return { p1: tuple(st, [lo, hi, ...rest]), p2: tuple(st, [hi, lo, ...rest]) };
};

/** A set note with one value, {2, 2} = {2}: only one crossing fits. */
const singleSet = (clue?: ClueSpec) => clue?.clue === "set" && clue.at[0] === clue.at[1];

export const fishName = (fish: FishKind, labels: Labels) =>
  match(fish)
    .with("kerapu", () => labels.fishKerapu)
    .with("tongkol", () => labels.fishTongkol)
    .with("kakap", () => labels.fishKakap)
    .with("bandeng", () => labels.fishBandeng)
    .with("cakalang", () => labels.fishCakalang)
    .with("tenggiri", () => labels.fishTenggiri)
    .exhaustive();

export const axisLetters = (labels: Labels) => [labels.axisLetter1, labels.axisLetter2, labels.axisLetter3];

/** Ripple reading, e.g. "T1 · B0" or "T1 · B0 · K2". */
export const readoutText = (counts: number[], labels: Labels) =>
  join(map(counts, (n, d) => `${axisLetters(labels)[d]}${n}`), " · ");

/** Size of the whole product as KaTeX: "2 \\cdot 3" or "2^{3}" when every factor is the same set. */
export const sizeFormula = (spec: Spec) =>
  uniq(spec.names).length === 1 && spec.axes.length > 1
    ? `${spec.axes[0].length}^{${spec.axes.length}}`
    : join(map(spec.axes, (a) => a.length), " \\cdot ");

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

/** Longer explanation of a clue's form (shown when the player hovers the board line). */
export function clueNote(spec: Spec, clue: ClueSpec, labels: Labels) {
  const vars = { clue: clueText(TEX, spec, clue), ...setCandidates(TEX, clue) };
  const template = match(clue.clue)
    .with("pair", () => (clue.at.length === 3 ? labels.notePair3 : labels.notePair))
    .with("set", () => (singleSet(clue) ? labels.noteSetSame : labels.noteSet))
    .with("wk", () => labels.noteWk)
    .with("partial", () => labels.notePartial)
    .with("nested", () => labels.noteNested)
    .with("word", () => labels.noteWord)
    .exhaustive();
  return fill(template, vars);
}

/** Toast after a catch, worded by the clue's form so each catch re-teaches its idea. */
export function catchText(spec: Spec, clue: ClueSpec | undefined, fish: string, c: Cell, labels: Labels) {
  const vars = { fish, pair: pairText(TEX, spec, c), clue: clue ? clueText(TEX, spec, clue) : "", first: valuesOf(spec, c)[0] };
  const template = match(clue?.clue)
    .with("set", () => (singleSet(clue) ? labels.catchSetSame : labels.catchSet))
    .with("wk", () => labels.catchWk)
    .with("partial", () => labels.catchPartial)
    .with("nested", () => labels.catchNested)
    .with("word", () => labels.catchWord)
    .otherwise(() => labels.catchPair);
  return fill(template, vars);
}
