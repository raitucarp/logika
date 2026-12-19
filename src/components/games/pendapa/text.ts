import { join, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { decode, holds, normBox, objectById, type Box } from "./rules";
import { CODINGS, type Coding, type Labels, type Pair, type Spec, type Station, type TaskSpec } from "./types";

/** Turns pendapa state into in-world Unicode text and toast wording. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, k: string) => (k in vars ? String(vars[k]) : whole));

export const nameOf = (spec: Spec, id: string) => objectById(spec, id)?.name ?? id;

/** The abstract message "(a, b)": first a, then b. */
export const msgText = (spec: Spec, [a, b]: Pair, { msgPair }: Labels) => fill(msgPair, { a: nameOf(spec, a), b: nameOf(spec, b) });

/** The code a scribe writes: ⟨a, b⟩ for Kiri, ‖a, b‖ for Kanan. */
export const codeText = (spec: Spec, coding: Coding, [a, b]: Pair, { kiriPair, kananPair }: Labels) =>
  fill(coding === "kiri" ? kiriPair : kananPair, { a: nameOf(spec, a), b: nameOf(spec, b) });

/** A box written out as a set of sets, smaller baskets first, e.g. "{{3}, {1, 3}}". */
export const boxText = (spec: Spec, box: Box, { emptySet }: Labels) => {
  const n = sortBy(normBox(box), "length");
  return n.length === 0 ? emptySet : `{${join(map(n, (s) => `{${join(map(s, (id) => nameOf(spec, id)), ", ")}}`), ", ")}}`;
};

export const scribeName = (coding: Coding, { kiriName, kananName }: Labels) => (coding === "kiri" ? kiriName : kananName);

export const scribeRule = (coding: Coding, { kiriRule, kananRule }: Labels) => (coding === "kiri" ? kiriRule : kananRule);

const relSymbol = ({ archives }: Spec, coding: Coding, { relLt, relLe, relIn }: Labels) =>
  match(archives[coding]?.rel)
    .with("lt", () => relLt)
    .with("le", () => relLe)
    .with("in", () => relIn)
    .otherwise(() => "");

/** How a scribe reads a box, with the verdict of its archive: "(0, 2): 0 < 2 ✓". */
export function readingText(spec: Spec, coding: Coding, box: Box, labels: Labels) {
  const { notCode, yes, no } = labels;
  const pair = decode(box, coding);
  const archive = spec.archives[coding];
  if (!pair) return notCode;
  const msg = msgText(spec, pair, labels);
  if (!archive?.rel) return msg;
  const mark = holds(spec, archive, pair) ? yes : no;
  return `${msg}: ${nameOf(spec, pair[0])} ${relSymbol(spec, coding, labels)} ${nameOf(spec, pair[1])} ${mark}`;
}

/** Name of a destination as said in toasts. */
export const destText = ({ archives }: Spec, dest: Station, labels: Labels) =>
  match(dest)
    .with("kiri", "kanan", (c) => `${scribeName(c, labels)} (${archives[c]?.name ?? ""})`)
    .with("both", () => labels.destBoth)
    .otherwise(() => labels.destTolak);

/** Explains, for a misrouted box, how each scribe reads it. */
export function sortWhy(spec: Spec, box: Box, dest: Station, labels: Labels) {
  const reads = map(CODINGS, (coding) => (spec.archives[coding] ? `${scribeName(coding, labels)}: ${readingText(spec, coding, box, labels)}` : ""));
  return fill(labels.sortWrong, {
    box: boxText(spec, box, labels),
    reads: join(reads.filter(Boolean), "; "),
    dest: destText(spec, dest, labels),
  });
}

/** What the order board says for a task. */
export const promptOf = (spec: Spec, task: TaskSpec, labels: Labels) =>
  match(task)
    .with({ kind: "pack" }, ({ pair, to }) => fill(labels.promptPack, { msg: msgText(spec, pair, labels), scribe: scribeName(to, labels) }))
    .with({ kind: "unpack" }, ({ from }) => fill(labels.promptUnpack, { scribe: scribeName(from, labels) }))
    .with({ kind: "sort" }, () => labels.promptSort)
    .with({ kind: "judge" }, ({ text }) => fill(labels.promptJudge, { text }))
    .with({ kind: "argue" }, ({ ask }) => ask)
    .exhaustive();
