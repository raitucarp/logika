import { find } from "lodash-es";
import { match } from "ts-pattern";
import { probeValue, fill, listOf } from "./text";
import type { RunVerdict } from "./rules";
import type { BuildRound, CompareRound, Labels, ProbeRound } from "./types";

/** Why a run, an answer or a verdict went wrong, told by the concept behind it, then the card's own hint. */

const why = (labels: Labels, r: BuildRound, v: RunVerdict) =>
  match(v)
    .with({ kind: "ok" }, () => "")
    .with({ kind: "none" }, (n) => fill(labels.jamNone, { list: listOf(labels, n.sacks) }))
    .with({ kind: "split" }, (n) => fill(labels.jamSplit, { x: n.sack, list: listOf(labels, n.baskets) }))
    .with({ kind: "wrong" }, (n) =>
      match(n.want.length)
        .with(0, () => fill(labels.wrongNone, { x: n.sack }))
        .when(
          (k) => k > 1 && !r.choose,
          () => fill(labels.wrongMany, { x: n.sack, list: listOf(labels, n.want) })
        )
        .when(
          (k) => k > 1,
          () => fill(labels.wrongChoose, { x: n.sack, y: n.got, list: listOf(labels, n.want) })
        )
        .otherwise(() => fill(labels.wrongValue, { x: n.sack, y: n.got, z: n.want[0] ?? "" }))
    )
    .with({ kind: "filled" }, (n) => fill(labels.wrongFilled, { y: n.basket }))
    .with({ kind: "unused" }, (n) => fill(labels.wrongUnused, { list: listOf(labels, n.baskets) }))
    .exhaustive();

export const runText = (labels: Labels, r: BuildRound, v: RunVerdict) => `${why(labels, r, v)} ${r.hint}`.trim();

/** A wrong option card: a sack where its rule and the mill part ways (tested, if possible). */
export function optionText(labels: Labels, r: ProbeRound, i: number, tested: string[]) {
  const o = r.options[i];
  const differs = (s: string) => o?.values[s] !== probeValue(r, s);
  const sack = find(tested, differs) ?? find(r.sacks, differs) ?? "";
  return `${fill(labels.wrongOption, { text: o?.text ?? "", x: sack, w: o?.values[sack] ?? "", v: probeValue(r, sack) })} ${r.hint}`.trim();
}

/** A wrong "same" or "different" verdict on two mills. */
export function compareText(labels: Labels, r: CompareRound, saidSame: boolean) {
  const sack = find(r.sacks, (s) => r.a[s] !== r.b[s]) ?? "";
  const text = saidSame ? fill(labels.wrongSame, { x: sack, a: r.a[sack] ?? "", b: r.b[sack] ?? "" }) : labels.wrongDiff;
  return `${text} ${r.hint}`.trim();
}
