import { filter, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { answersFor, mismatches, subsets, trapOf, type Answer } from "./rules";
import type { Option, SessionState } from "./state";
import { clueText, fill, setText, tagOf } from "./text";
import type { Labels, Spec, Step } from "./types";

/** The plaques of a step and what they say, the sign above them and the line a step opens with. */

const cards = (n: number): Option[] => map(range(2 ** n), (index): Option => ({ kind: "card", i: index }));

/** The plaques a step shows now. */
export function optionsFor(spec: Spec, state: SessionState, step: Step): Option[] {
  const n = spec.tags.length;
  return match(step)
    .with({ kind: "tebak" }, ({ clues }) => map(clues ?? [], (_, index): Option => ({ kind: "clue", i: index })))
    .with({ kind: "tuding" }, (tudingStep) => (state.isUnmasked ? [] : map(answersFor(state.known, state.diag, tudingStep.x), (answer): Option => ({ kind: "answer", a: answer }))))
    .with({ kind: "coba" }, (): Option[] => [{ kind: "mustahil" }])
    .with({ kind: "diri" }, (): Option[] => [])
    .with({ kind: "hitung" }, () => cards(n))
    .with({ kind: "jebak" }, () => cards(n))
    .with({ kind: "pilih" }, (pilihStep) => map(pilihStep.options, (_, index): Option => ({ kind: "pilih", i: index })))
    .exhaustive();
}

export const answerText = (labels: Labels, { tags }: Spec, answer: Answer, far = "") =>
  match(answer)
    .with({ kind: "at" }, ({ y }) => fill(labels.optAt, { h: tagOf(tags, y) }))
    .with({ kind: "far" }, () => fill(labels.optFar, { far }))
    .with({ kind: "none" }, () => labels.optNone)
    .exhaustive();

/** A list card: its list, plus who holds it (counting) or the house it is given to (trapping). */
export function cardText(labels: Labels, spec: Spec, step: Step, index: number, handed: number[]) {
  const { tags } = spec;
  const card = setText(labels, tags, subsets(tags.length)[index] ?? []);
  if (step.kind === "jebak") return fill(labels.cardGive, { card, h: tagOf(tags, step.give[index] ?? 0) });
  const who = filter(range(handed.length), (height) => handed[height] === index);
  return who.length === 0 ? card : fill(labels.cardHeld, { card, who: map(who, (height) => tagOf(tags, height)).join(", ") });
}

export function optionText(labels: Labels, spec: Spec, state: SessionState, step: Step, option: Option) {
  return match(option)
    .with({ kind: "clue" }, ({ i }) => {
      const clues = step.kind === "tebak" ? (step.clues ?? []) : [];
      return clueText(labels, spec.tags, state.truth, clues[i], includes(state.opened, i));
    })
    .with({ kind: "answer" }, ({ a }) => answerText(labels, spec, a, step.kind === "tuding" ? step.far : ""))
    .with({ kind: "mustahil" }, () => labels.optMustahil)
    .with({ kind: "card" }, ({ i }) => cardText(labels, spec, step, i, state.handed))
    .with({ kind: "pilih" }, ({ i }) => (step.kind === "pilih" ? (step.options[i] ?? "") : ""))
    .exhaustive();
}

/** Lists nobody holds while counting. */
export const unheldCount = (n: number, handed: number[]) => 2 ** n - new Set(handed).size;

/** The one-line sign above the plaques. */
export function signText(labels: Labels, spec: Spec, state: SessionState, step: Step) {
  const { tags } = spec;
  const t = (x: number) => tagOf(tags, x);
  const { hover } = state;
  return match(step)
    .with({ kind: "tebak" }, () => {
      if (hover?.col === undefined || hover.row === undefined) return labels.signTebak;
      if (hover.row === hover.col) return fill(labels.signDiag, { h: t(hover.col) });
      return hover.row === -1 ? fill(labels.signAbar, { h: t(hover.col) }) : labels.signTebak;
    })
    .with({ kind: "tuding" }, ({ x, far }) => fill(labels.signTuding, { h: tagOf(tags, x, far) }))
    .with({ kind: "coba" }, ({ x }) => fill(labels.signCoba, { h: t(x), k: mismatches(state.truth, x).length }))
    .with({ kind: "diri" }, () => labels.signDiri)
    .with({ kind: "hitung" }, () =>
      state.phase === "kartu" ? fill(labels.signKartu, { h: t(state.turn) }) : fill(labels.signSisa, { u: unheldCount(tags.length, state.handed), n: 2 ** tags.length })
    )
    .with({ kind: "jebak" }, ({ give }) =>
      match(state.phase)
        .with("d", () => labels.signD)
        .with("x", () => labels.signX)
        .otherwise(() => fill(labels.signKembar, { h: t(trapOf(tags.length, give).x) }))
    )
    .with({ kind: "pilih" }, ({ sign }) => sign)
    .exhaustive();
}

/** The line read when a step opens. */
export function introText(labels: Labels, spec: Spec, step: Step) {
  const { tags } = spec;
  return (
    step.call ??
    match(step)
      .with({ kind: "tebak" }, () => labels.introTebak)
      .with({ kind: "tuding" }, ({ x, far }) => (x < 0 ? fill(labels.introTudingFar, { far: far ?? "" }) : fill(labels.introTuding, { h: tagOf(tags, x) })))
      .with({ kind: "coba" }, ({ x }) => fill(labels.introCoba, { h: tagOf(tags, x) }))
      .with({ kind: "diri" }, () => labels.introDiri)
      .with({ kind: "hitung" }, () => fill(labels.introHitung, { n: 2 ** tags.length, r: tags.length }))
      .with({ kind: "jebak" }, () => fill(labels.introJebak, { n: 2 ** tags.length, r: tags.length }))
      .with({ kind: "pilih" }, ({ sign }) => sign)
      .exhaustive()
  );
}
