import { constant, filter, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { answersFor, mismatches, type Answer } from "./rules";
import { subsets, trapOf } from "./rules-subsets";
import type { Option, SessionState } from "./state";
import { clueText, fill, setText, tagOf } from "./text";
import type { Labels, Specification, Step, TudingStep, CobaStep, JebakStep } from "./types";
import { cards, whenCobaOptions, whenDiri, whenPilihOptions, whenPilihSign, whenTebakOptions } from "./words-helpers";
import type { WhenAnswerInput, WhenAtHeightInput, WhenClueInput } from "./words-types";

/** The plaques a step shows now. */
export function optionsFor(specification: Specification, state: SessionState, step: Step): Option[] {
  const length = specification.tags.length;
  const whenTudingOptions = (tudingStep: TudingStep) => {
    const describeAnswerOption = (answer: Answer): Option => ({ kind: "answer", answer });
    return state.isUnmasked ? [] : map(answersFor(state.known, state.diagonal, tudingStep.x), describeAnswerOption);
  };
  const whenHitungOptions = () => cards(length);
  return match(step)
    .with({ kind: "tebak" }, whenTebakOptions)
    .with({ kind: "tuding" }, whenTudingOptions)
    .with({ kind: "coba" }, whenCobaOptions)
    .with({ kind: "diri" }, whenDiri)
    .with({ kind: "hitung" }, whenHitungOptions)
    .with({ kind: "jebak" }, whenHitungOptions)
    .with({ kind: "pilih" }, whenPilihOptions)
    .exhaustive();
}

export const answerText = (labels: Labels, { tags }: Specification, answer: Answer, far = "") => {
  const whenAtHeight = ({ y }: WhenAtHeightInput) => fill(labels.optAt, { h: tagOf(tags, y) });
  const whenFar = () => fill(labels.optFar, { far });
  return match(answer)
    .with({ kind: "at" }, whenAtHeight)
    .with({ kind: "far" }, whenFar)
    .with({ kind: "none" }, constant(labels.optNone))
    .exhaustive();
};

/** A list card: its list, plus who holds it (counting) or the house it is given to (trapping). */
export function cardText(labels: Labels, specification: Specification, step: Step, index: number, handed: number[]) {
  const { tags } = specification;
  const card = setText(labels, tags, subsets(tags.length)[index] ?? []);
  if (step.kind === "jebak") return fill(labels.cardGive, { card, h: tagOf(tags, step.give[index] ?? 0) });
  const holdsThisCard = (height: number) => handed[height] === index;
  const who = filter(range(handed.length), holdsThisCard);
  const readTag = (height: number) => tagOf(tags, height);
  return who.length === 0 ? card : fill(labels.cardHeld, { card, who: map(who, readTag).join(", ") });
}

export function optionText(
  labels: Labels,
  specification: Specification,
  state: SessionState,
  step: Step,
  option: Option
) {
  const whenClue = ({ index }: WhenClueInput) => {
    const clues = step.kind === "tebak" ? (step.clues ?? []) : [];
    return clueText(labels, specification.tags, state.truth, clues[index], includes(state.opened, index));
  };
  const whenAnswer = ({ answer }: WhenAnswerInput) =>
    answerText(labels, specification, answer, step.kind === "tuding" ? step.far : "");
  const whenCard = ({ index }: WhenClueInput) => cardText(labels, specification, step, index, state.handed);
  const whenPilihText = ({ index }: WhenClueInput) => (step.kind === "pilih" ? (step.options[index] ?? "") : "");
  return match(option)
    .with({ kind: "clue" }, whenClue)
    .with({ kind: "answer" }, whenAnswer)
    .with({ kind: "mustahil" }, constant(labels.optMustahil))
    .with({ kind: "card" }, whenCard)
    .with({ kind: "pilih" }, whenPilihText)
    .exhaustive();
}

/** Lists nobody holds while counting. */
export const unheldCount = (houseCount: number, handed: number[]) => 2 ** houseCount - new Set(handed).size;

/** The one-line sign above the plaques. */
export function signText(labels: Labels, specification: Specification, state: SessionState, step: Step) {
  const { tags } = specification;
  const tagAt = (x: number) => tagOf(tags, x);
  const { hover } = state;
  const whenTebakSign = () => {
    if (hover?.column === undefined || hover.row === undefined) return labels.signTebak;
    if (hover.row === hover.column) return fill(labels.signDiag, { h: tagAt(hover.column) });
    return hover.row === -1 ? fill(labels.signAbar, { h: tagAt(hover.column) }) : labels.signTebak;
  };
  const whenTudingSign = ({ x, far }: TudingStep) => fill(labels.signTuding, { h: tagOf(tags, x, far) });
  const whenCobaSign = ({ x }: CobaStep) =>
    fill(labels.signCoba, { h: tagAt(x), k: mismatches(state.truth, x).length });
  const whenHitungSign = () =>
    state.phase === "kartu"
      ? fill(labels.signKartu, { h: tagAt(state.turn) })
      : fill(labels.signSisa, { u: unheldCount(tags.length, state.handed), n: 2 ** tags.length });
  const whenJebakSign = ({ give }: JebakStep) => {
    const otherwiseTwinSign = () => fill(labels.signKembar, { h: tagAt(trapOf(tags.length, give).x) });
    return match(state.phase)
      .with("d", constant(labels.signD))
      .with("x", constant(labels.signX))
      .otherwise(otherwiseTwinSign);
  };
  return match(step)
    .with({ kind: "tebak" }, whenTebakSign)
    .with({ kind: "tuding" }, whenTudingSign)
    .with({ kind: "coba" }, whenCobaSign)
    .with({ kind: "diri" }, constant(labels.signDiri))
    .with({ kind: "hitung" }, whenHitungSign)
    .with({ kind: "jebak" }, whenJebakSign)
    .with({ kind: "pilih" }, whenPilihSign)
    .exhaustive();
}

/** The line read when a step opens. */
export function introText(labels: Labels, specification: Specification, step: Step) {
  const { tags } = specification;
  const whenTudingIntro = ({ x, far }: TudingStep) =>
    x < 0 ? fill(labels.introTudingFar, { far: far ?? "" }) : fill(labels.introTuding, { h: tagOf(tags, x) });
  const whenCobaIntro = ({ x }: CobaStep) => fill(labels.introCoba, { h: tagOf(tags, x) });
  const whenHitungIntro = () => fill(labels.introHitung, { n: 2 ** tags.length, r: tags.length });
  const whenJebakIntro = () => fill(labels.introJebak, { n: 2 ** tags.length, r: tags.length });
  return (
    step.call ??
    match(step)
      .with({ kind: "tebak" }, constant(labels.introTebak))
      .with({ kind: "tuding" }, whenTudingIntro)
      .with({ kind: "coba" }, whenCobaIntro)
      .with({ kind: "diri" }, constant(labels.introDiri))
      .with({ kind: "hitung" }, whenHitungIntro)
      .with({ kind: "jebak" }, whenJebakIntro)
      .with({ kind: "pilih" }, whenPilihSign)
      .exhaustive()
  );
}
