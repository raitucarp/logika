import { constant, join, map, sortBy, take, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { ClueSpecification, FishKind, Labels, Specification } from "./types";
import { valuesOf, type Cell } from "./rules";
import type { Style } from "./notation-types";
import { clueText, tuple } from "./notation-clue";

export const UNIFORM: Style = {
  leftAngle: "⟨",
  rightAngle: "⟩",
  leftBrace: "{",
  rightBrace: "}",
  hole: "?",
  dot: "·",
  quote: (word) => `“${word}”`,
};
export const TEX: Style = {
  leftAngle: "\\langle ",
  rightAngle: " \\rangle",
  leftBrace: "\\{",
  rightBrace: "\\}",
  hole: "\\,?\\,",
  dot: "\\cdot",
  quote: (word) => `\\text{“${word}”}`,
};

/** The crossing ⟨a, b⟩ (or ⟨a, b, c⟩). */
export const pairText = (style: Style, specification: Specification, cell: Cell) =>
  tuple(style, valuesOf(specification, cell));
/** A sweep line: the last coordinate left open, ⟨a, ·⟩. */
export const lineText = (style: Style, specification: Specification, cell: Cell) =>
  tuple(style, [...take(valuesOf(specification, cell), cell.length - 1), style.dot]);

/** The two crossings an unordered note could mean, in a fixed order that does not give the answer away. */
export const setCandidates = (style: Style, { at }: ClueSpecification) => {
  const [first, second, ...rest] = at;
  const [low, high] = sortBy([first, second]);
  return { p1: tuple(style, [low, high, ...rest]), p2: tuple(style, [high, low, ...rest]) };
};

/** A set note with one value, {2, 2} = {2}: only one crossing fits. */
const singleSet = (clue?: ClueSpecification) => clue?.clue === "set" && clue.at[0] === clue.at[1];

export const fishName = (
  fish: FishKind,
  { fishKerapu, fishTongkol, fishKakap, fishBandeng, fishCakalang, fishTenggiri }: Labels
) =>
  match(fish)
    .with("kerapu", constant(fishKerapu))
    .with("tongkol", constant(fishTongkol))
    .with("kakap", constant(fishKakap))
    .with("bandeng", constant(fishBandeng))
    .with("cakalang", constant(fishCakalang))
    .with("tenggiri", constant(fishTenggiri))
    .exhaustive();

export const axisLetters = ({ axisLetter1, axisLetter2, axisLetter3 }: Labels) => [
  axisLetter1,
  axisLetter2,
  axisLetter3,
];

/** Ripple reading, e.g. "T1 · B0" or "T1 · B0 · K2". */
export const readoutText = (counts: number[], labels: Labels) => {
  const describeAxisCount = (count: number, index: number) => `${axisLetters(labels)[index]}${count}`;
  return join(map(counts, describeAxisCount), " · ");
};

const readAxisLength = (axis: string[]) => axis.length;

/** Size of the whole product as KaTeX: "2 \\cdot 3" or "2^{3}" when every factor is the same set. */
export const sizeFormula = ({ names, axes }: Specification) =>
  uniq(names).length === 1 && axes.length > 1
    ? `${axes[0].length}^{${axes.length}}`
    : join(map(axes, readAxisLength), " \\cdot ");

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** Longer explanation of a clue's form (shown when the player hovers the board line). */
export function clueNote(specification: Specification, clue: ClueSpecification, labels: Labels) {
  const { notePair3, notePair, noteSetSame, noteSet, noteKuratowski, notePartial, noteNested, noteWord } = labels;
  const variables = { clue: clueText(TEX, specification, clue), ...setCandidates(TEX, clue) };
  const whenPairNote = () => (clue.at.length === 3 ? notePair3 : notePair);
  const whenSetNote = () => (singleSet(clue) ? noteSetSame : noteSet);
  const template = match(clue.clue)
    .with("pair", whenPairNote)
    .with("set", whenSetNote)
    .with("wk", constant(noteKuratowski))
    .with("partial", constant(notePartial))
    .with("nested", constant(noteNested))
    .with("word", constant(noteWord))
    .exhaustive();
  return fill(template, variables);
}

/** Toast after a catch, worded by the clue's form so each catch re-teaches its idea. */
export function catchText(
  specification: Specification,
  clue: ClueSpecification | undefined,
  fish: string,
  cell: Cell,
  labels: Labels
) {
  const { catchSetSame, catchSet, catchKuratowski, catchPartial, catchNested, catchWord, catchPair } = labels;
  const variables = {
    fish,
    pair: pairText(TEX, specification, cell),
    clue: clue ? clueText(TEX, specification, clue) : "",
    first: valuesOf(specification, cell)[0],
  };
  const whenSetCaught = () => (singleSet(clue) ? catchSetSame : catchSet);
  const template = match(clue?.clue)
    .with("set", whenSetCaught)
    .with("wk", constant(catchKuratowski))
    .with("partial", constant(catchPartial))
    .with("nested", constant(catchNested))
    .with("word", constant(catchWord))
    .otherwise(constant(catchPair));
  return fill(template, variables);
}
