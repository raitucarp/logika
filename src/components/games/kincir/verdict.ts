import { constant, find } from "lodash-es";
import { match } from "ts-pattern";
import { probeValue, fill, listOf } from "./text";
import type { RunVerdict } from "./chute-rules";
import type { BuildRound, CompareRound, Labels, ProbeRound } from "./types";

interface WhenNoneInput {
  sacks: string[];
}

interface WhenSplitInput {
  sack: string;
  baskets: string[];
}

interface WhenWrongInput {
  want: string[];
  sack: string;
  got: string;
}

interface WhenFilledInput {
  basket: string;
}

interface WhenUnusedInput {
  baskets: string[];
}

const isWantedCountAboveOne = (wantedCount: number) => wantedCount > 1;

/** Why a run, an answer or a verdict went wrong, told by the concept behind it, then the card's own hint. */

const why = (labels: Labels, { choose }: BuildRound, runVerdict: RunVerdict) => {
  const whenNone = ({ sacks }: WhenNoneInput) => fill(labels.jamNone, { list: listOf(labels, sacks) });
  const whenSplit = ({ sack, baskets }: WhenSplitInput) =>
    fill(labels.jamSplit, { x: sack, list: listOf(labels, baskets) });
  const whenWrong = ({ want, sack, got }: WhenWrongInput) => {
    const whenZero = () => fill(labels.wrongNone, { x: sack });
    const isManyBasketsWanted = (wantedCount: number) => wantedCount > 1 && !choose;
    const whenManyBasketsWanted = () => fill(labels.wrongMany, { x: sack, list: listOf(labels, want) });
    const whenWantedCountAboveOne = () => fill(labels.wrongChoose, { x: sack, y: got, list: listOf(labels, want) });
    const otherwiseWrongValue = () => fill(labels.wrongValue, { x: sack, y: got, z: want[0] ?? "" });
    return match(want.length)
      .with(0, whenZero)
      .when(isManyBasketsWanted, whenManyBasketsWanted)
      .when(isWantedCountAboveOne, whenWantedCountAboveOne)
      .otherwise(otherwiseWrongValue);
  };
  const whenFilled = ({ basket }: WhenFilledInput) => fill(labels.wrongFilled, { y: basket });
  const whenUnused = ({ baskets }: WhenUnusedInput) => fill(labels.wrongUnused, { list: listOf(labels, baskets) });
  return match(runVerdict)
    .with({ kind: "ok" }, constant(""))
    .with({ kind: "none" }, whenNone)
    .with({ kind: "split" }, whenSplit)
    .with({ kind: "wrong" }, whenWrong)
    .with({ kind: "filled" }, whenFilled)
    .with({ kind: "unused" }, whenUnused)
    .exhaustive();
};

export const runText = (labels: Labels, buildRound: BuildRound, runVerdict: RunVerdict) =>
  `${why(labels, buildRound, runVerdict)} ${buildRound.hint}`.trim();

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
  const { sacks, firstMill, secondMill, hint } = compareRound;
  const millsDifferOnSack = (sack: string) => firstMill[sack] !== secondMill[sack];
  const sack = find(sacks, millsDifferOnSack) ?? "";
  const text = hasSaidSame
    ? fill(labels.wrongSame, { x: sack, a: firstMill[sack] ?? "", b: secondMill[sack] ?? "" })
    : labels.wrongDiff;
  return `${text} ${hint}`.trim();
}
