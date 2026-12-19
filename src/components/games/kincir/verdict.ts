import { find } from "lodash-es";
import { match } from "ts-pattern";
import { probeValue, fill, listOf } from "./text";
import type { RunVerdict } from "./rules";
import type { BuildRound, CompareRound, Labels, ProbeRound } from "./types";

/** Why a run, an answer or a verdict went wrong, told by the concept behind it, then the card's own hint. */

const why = (labels: Labels, { choose }: BuildRound, runVerdict: RunVerdict) =>
  match(runVerdict)
    .with({ kind: "ok" }, () => "")
    .with({ kind: "none" }, ({ sacks }) => fill(labels.jamNone, { list: listOf(labels, sacks) }))
    .with({ kind: "split" }, ({ sack, baskets }) => fill(labels.jamSplit, { x: sack, list: listOf(labels, baskets) }))
    .with({ kind: "wrong" }, ({ want, sack, got }) =>
      match(want.length)
        .with(0, () => fill(labels.wrongNone, { x: sack }))
        .when(
          (k) => k > 1 && !choose,
          () => fill(labels.wrongMany, { x: sack, list: listOf(labels, want) })
        )
        .when(
          (k) => k > 1,
          () => fill(labels.wrongChoose, { x: sack, y: got, list: listOf(labels, want) })
        )
        .otherwise(() => fill(labels.wrongValue, { x: sack, y: got, z: want[0] ?? "" }))
    )
    .with({ kind: "filled" }, ({ basket }) => fill(labels.wrongFilled, { y: basket }))
    .with({ kind: "unused" }, ({ baskets }) => fill(labels.wrongUnused, { list: listOf(labels, baskets) }))
    .exhaustive();

export const runText = (labels: Labels, buildRound: BuildRound, runVerdict: RunVerdict) => `${why(labels, buildRound, runVerdict)} ${buildRound.hint}`.trim();

/** A wrong option card: a sack where its rule and the mill part ways (tested, if possible). */
export function optionText(labels: Labels, probeRound: ProbeRound, index: number, tested: string[]) {
  const { options, sacks, hint } = probeRound;
  const option = options[index];
  const differs = (text: string) => option?.values[text] !== probeValue(probeRound, text);
  const sack = find(tested, differs) ?? find(sacks, differs) ?? "";
  return `${fill(labels.wrongOption, { text: option?.text ?? "", x: sack, w: option?.values[sack] ?? "", v: probeValue(probeRound, sack) })} ${hint}`.trim();
}

/** A wrong "same" or "different" verdict on two mills. */
export function compareText(labels: Labels, compareRound: CompareRound, hasSaidSame: boolean) {
  const { sacks, a, b, hint } = compareRound;
  const sack = find(sacks, (sack) => a[sack] !== b[sack]) ?? "";
  const text = hasSaidSame ? fill(labels.wrongSame, { x: sack, a: a[sack] ?? "", b: b[sack] ?? "" }) : labels.wrongDiff;
  return `${text} ${hint}`.trim();
}
