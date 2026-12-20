import { constant, join, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { decode, holds, normalizedBox, objectById, type Box } from "./rules";
import {
  CODINGS,
  type Coding,
  type Labels,
  type Pair,
  type Specification,
  type Station,
  type TaskSpecification,
} from "./types";

interface WhenPackInput {
  pair: Pair;
  to: Coding;
}

interface WhenUnpackInput {
  from: Coding;
}

interface WhenJudgeInput {
  text: string;
}

interface WhenArgueInput {
  ask: string;
}

/** Turns pendapa state into in-world Unicode text and toast wording. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

export const nameOf = (specification: Specification, id: string) => objectById(specification, id)?.name ?? id;

/** The abstract message "(a, b)": first a, then b. */
export const messageText = (specification: Specification, [first, second]: Pair, { messagePair }: Labels) =>
  fill(messagePair, { a: nameOf(specification, first), b: nameOf(specification, second) });

/** The code a scribe writes: ⟨a, b⟩ for Kiri, ‖a, b‖ for Kanan. */
export const codeText = (
  specification: Specification,
  coding: Coding,
  [first, second]: Pair,
  { kiriPair, kananPair }: Labels
) =>
  fill(coding === "kiri" ? kiriPair : kananPair, { a: nameOf(specification, first), b: nameOf(specification, second) });

/** A box written out as a set of sets, smaller baskets first, e.g. "{{3}, {1, 3}}". */
export const boxText = (specification: Specification, box: Box, { emptySet }: Labels) => {
  const baskets = sortBy(normalizedBox(box), "length");
  const writeBasket = (basket: string[]) => {
    const writeObjectName = (id: string) => nameOf(specification, id);
    return `{${join(map(basket, writeObjectName), ", ")}}`;
  };
  return baskets.length === 0 ? emptySet : `{${join(map(baskets, writeBasket), ", ")}}`;
};

export const scribeName = (coding: Coding, { kiriName, kananName }: Labels) =>
  coding === "kiri" ? kiriName : kananName;

export const scribeRule = (coding: Coding, { kiriRule, kananRule }: Labels) =>
  coding === "kiri" ? kiriRule : kananRule;

const relationSymbol = (
  { archives }: Specification,
  coding: Coding,
  { relationLess, relationLessOrEqual, relationIn }: Labels
) =>
  match(archives[coding]?.relation)
    .with("lt", constant(relationLess))
    .with("le", constant(relationLessOrEqual))
    .with("in", constant(relationIn))
    .otherwise(constant(""));

/** How a scribe reads a box, with the verdict of its archive: "(0, 2): 0 < 2 ✓". */
export function readingText(specification: Specification, coding: Coding, box: Box, labels: Labels) {
  const { notCode, yes, no } = labels;
  const pair = decode(box, coding);
  const archive = specification.archives[coding];
  if (!pair) return notCode;
  const message = messageText(specification, pair, labels);
  if (!archive?.relation) return message;
  const mark = holds(specification, archive, pair) ? yes : no;
  return `${message}: ${nameOf(specification, pair[0])} ${relationSymbol(specification, coding, labels)} ${nameOf(specification, pair[1])} ${mark}`;
}

/** Name of a destination as said in toasts. */
export const destinationText = ({ archives }: Specification, destination: Station, labels: Labels) => {
  const whenKiriOrKanan = (coding: Coding) => `${scribeName(coding, labels)} (${archives[coding]?.name ?? ""})`;
  return match(destination)
    .with("kiri", "kanan", whenKiriOrKanan)
    .with("both", constant(labels.destinationBoth))
    .otherwise(constant(labels.destinationTolak));
};

/** Explains, for a misrouted box, how each scribe reads it. */
export function sortWhy(specification: Specification, box: Box, destination: Station, labels: Labels) {
  const writeScribeReading = (coding: Coding) =>
    specification.archives[coding]
      ? `${scribeName(coding, labels)}: ${readingText(specification, coding, box, labels)}`
      : "";
  const reads = map(CODINGS, writeScribeReading);
  return fill(labels.sortWrong, {
    box: boxText(specification, box, labels),
    reads: join(reads.filter(Boolean), "; "),
    dest: destinationText(specification, destination, labels),
  });
}

const whenArgue = ({ ask }: WhenArgueInput) => ask;

/** What the order board says for a task. */
export const promptOf = (specification: Specification, task: TaskSpecification, labels: Labels) => {
  const whenPack = ({ pair, to }: WhenPackInput) =>
    fill(labels.promptPack, { msg: messageText(specification, pair, labels), scribe: scribeName(to, labels) });
  const whenUnpack = ({ from }: WhenUnpackInput) => fill(labels.promptUnpack, { scribe: scribeName(from, labels) });
  const whenJudge = ({ text }: WhenJudgeInput) => fill(labels.promptJudge, { text });
  return match(task)
    .with({ kind: "pack" }, whenPack)
    .with({ kind: "unpack" }, whenUnpack)
    .with({ kind: "sort" }, constant(labels.promptSort))
    .with({ kind: "judge" }, whenJudge)
    .with({ kind: "argue" }, whenArgue)
    .exhaustive();
};
