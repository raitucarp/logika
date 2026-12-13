import { join, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { decode, holds, normBox, objectById, type Box } from "./rules";
import type { Coding, Labels, Pair, Spec, Station, TaskSpec } from "./types";

/** Turns pendapa state into in-world Unicode text and toast wording. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, k: string) => (k in vars ? String(vars[k]) : whole));

export const nameOf = (spec: Spec, id: string) => objectById(spec, id)?.name ?? id;

/** The abstract message "(a, b)": first a, then b. */
export const msgText = (spec: Spec, [a, b]: Pair, labels: Labels) => fill(labels.msgPair, { a: nameOf(spec, a), b: nameOf(spec, b) });

/** The code a scribe writes: ⟨a, b⟩ for Kiri, ‖a, b‖ for Kanan. */
export const codeText = (spec: Spec, coding: Coding, [a, b]: Pair, labels: Labels) =>
  fill(coding === "kiri" ? labels.kiriPair : labels.kananPair, { a: nameOf(spec, a), b: nameOf(spec, b) });

/** A box written out as a set of sets, smaller baskets first, e.g. "{{3}, {1, 3}}". */
export const boxText = (spec: Spec, box: Box, labels: Labels) => {
  const n = sortBy(normBox(box), "length");
  return n.length === 0 ? labels.emptySet : `{${join(map(n, (s) => `{${join(map(s, (id) => nameOf(spec, id)), ", ")}}`), ", ")}}`;
};

export const scribeName = (coding: Coding, labels: Labels) => (coding === "kiri" ? labels.kiriName : labels.kananName);

export const scribeRule = (coding: Coding, labels: Labels) => (coding === "kiri" ? labels.kiriRule : labels.kananRule);

const relSymbol = (spec: Spec, coding: Coding, labels: Labels) =>
  match(spec.archives[coding]?.rel)
    .with("lt", () => labels.relLt)
    .with("le", () => labels.relLe)
    .with("in", () => labels.relIn)
    .otherwise(() => "");

/** How a scribe reads a box, with the verdict of its archive: "(0, 2): 0 < 2 ✓". */
export function readingText(spec: Spec, coding: Coding, box: Box, labels: Labels) {
  const pair = decode(box, coding);
  const archive = spec.archives[coding];
  if (!pair) return labels.notCode;
  const msg = msgText(spec, pair, labels);
  if (!archive?.rel) return msg;
  const mark = holds(spec, archive, pair) ? labels.yes : labels.no;
  return `${msg}: ${nameOf(spec, pair[0])} ${relSymbol(spec, coding, labels)} ${nameOf(spec, pair[1])} ${mark}`;
}

/** Name of a destination as said in toasts. */
export const destText = (spec: Spec, dest: Station, labels: Labels) =>
  match(dest)
    .with("kiri", "kanan", (c) => `${scribeName(c, labels)} (${spec.archives[c]?.name ?? ""})`)
    .with("both", () => labels.destBoth)
    .otherwise(() => labels.destTolak);

/** Explains, for a misrouted box, how each scribe reads it. */
export function sortWhy(spec: Spec, box: Box, dest: Station, labels: Labels) {
  const reads = map(["kiri", "kanan"] as Coding[], (c) => (spec.archives[c] ? `${scribeName(c, labels)}: ${readingText(spec, c, box, labels)}` : ""));
  return fill(labels.sortWrong, {
    box: boxText(spec, box, labels),
    reads: join(reads.filter(Boolean), "; "),
    dest: destText(spec, dest, labels),
  });
}

/** What the order board says for a task. */
export const promptOf = (spec: Spec, t: TaskSpec, labels: Labels) =>
  match(t)
    .with({ kind: "pack" }, (p) => fill(labels.promptPack, { msg: msgText(spec, p.pair, labels), scribe: scribeName(p.to, labels) }))
    .with({ kind: "unpack" }, (u) => fill(labels.promptUnpack, { scribe: scribeName(u.from, labels) }))
    .with({ kind: "sort" }, () => labels.promptSort)
    .with({ kind: "judge" }, (j) => fill(labels.promptJudge, { text: j.text }))
    .with({ kind: "argue" }, (a) => a.ask)
    .exhaustive();
