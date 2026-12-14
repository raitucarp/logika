import { filter, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { answersFor, mismatches, subsets, trapOf, type Answer } from "./rules";
import type { Option, SessionState } from "./state";
import { clueText, fill, setText, tagOf } from "./text";
import type { Labels, Spec, Step } from "./types";

/** The plaques of a step and what they say, the sign above them and the line a step opens with. */

const cards = (n: number): Option[] => map(range(2 ** n), (i): Option => ({ kind: "card", i }));

/** The plaques a step shows now. */
export function optionsFor(spec: Spec, state: SessionState, step: Step): Option[] {
  const n = spec.tags.length;
  return match(step)
    .with({ kind: "tebak" }, (s) => map(s.clues ?? [], (_, i): Option => ({ kind: "clue", i })))
    .with({ kind: "tuding" }, (s) => (state.unmasked ? [] : map(answersFor(state.known, state.diag, s.x), (a): Option => ({ kind: "answer", a }))))
    .with({ kind: "coba" }, (): Option[] => [{ kind: "mustahil" }])
    .with({ kind: "diri" }, (): Option[] => [])
    .with({ kind: "hitung" }, () => cards(n))
    .with({ kind: "jebak" }, () => cards(n))
    .with({ kind: "pilih" }, (s) => map(s.options, (_, i): Option => ({ kind: "pilih", i })))
    .exhaustive();
}

export const answerText = (labels: Labels, spec: Spec, a: Answer, far = "") =>
  match(a)
    .with({ kind: "at" }, (x) => fill(labels.optAt, { h: tagOf(spec.tags, x.y) }))
    .with({ kind: "far" }, () => fill(labels.optFar, { far }))
    .with({ kind: "none" }, () => labels.optNone)
    .exhaustive();

/** A list card: its list, plus who holds it (counting) or the house it is given to (trapping). */
export function cardText(labels: Labels, spec: Spec, step: Step, i: number, handed: number[]) {
  const card = setText(labels, spec.tags, subsets(spec.tags.length)[i] ?? []);
  if (step.kind === "jebak") return fill(labels.cardGive, { card, h: tagOf(spec.tags, step.give[i] ?? 0) });
  const who = filter(range(handed.length), (h) => handed[h] === i);
  return who.length === 0 ? card : fill(labels.cardHeld, { card, who: map(who, (h) => tagOf(spec.tags, h)).join(", ") });
}

export function optionText(labels: Labels, spec: Spec, state: SessionState, step: Step, o: Option) {
  return match(o)
    .with({ kind: "clue" }, (x) => {
      const clues = step.kind === "tebak" ? (step.clues ?? []) : [];
      return clueText(labels, spec.tags, state.truth, clues[x.i], includes(state.opened, x.i));
    })
    .with({ kind: "answer" }, (x) => answerText(labels, spec, x.a, step.kind === "tuding" ? step.far : ""))
    .with({ kind: "mustahil" }, () => labels.optMustahil)
    .with({ kind: "card" }, (x) => cardText(labels, spec, step, x.i, state.handed))
    .with({ kind: "pilih" }, (x) => (step.kind === "pilih" ? (step.options[x.i] ?? "") : ""))
    .exhaustive();
}

/** Lists nobody holds while counting. */
export const unheldCount = (n: number, handed: number[]) => 2 ** n - new Set(handed).size;

/** The one-line sign above the plaques. */
export function signText(labels: Labels, spec: Spec, state: SessionState, step: Step) {
  const t = (x: number) => tagOf(spec.tags, x);
  const h = state.hover;
  return match(step)
    .with({ kind: "tebak" }, () => {
      if (h?.col === undefined || h.row === undefined) return labels.signTebak;
      if (h.row === h.col) return fill(labels.signDiag, { h: t(h.col) });
      return h.row === -1 ? fill(labels.signAbar, { h: t(h.col) }) : labels.signTebak;
    })
    .with({ kind: "tuding" }, (s) => fill(labels.signTuding, { h: tagOf(spec.tags, s.x, s.far) }))
    .with({ kind: "coba" }, (s) => fill(labels.signCoba, { h: t(s.x), k: mismatches(state.truth, s.x).length }))
    .with({ kind: "diri" }, () => labels.signDiri)
    .with({ kind: "hitung" }, () =>
      state.phase === "kartu" ? fill(labels.signKartu, { h: t(state.turn) }) : fill(labels.signSisa, { u: unheldCount(spec.tags.length, state.handed), n: 2 ** spec.tags.length })
    )
    .with({ kind: "jebak" }, (s) =>
      match(state.phase)
        .with("d", () => labels.signD)
        .with("x", () => labels.signX)
        .otherwise(() => fill(labels.signKembar, { h: t(trapOf(spec.tags.length, s.give).x) }))
    )
    .with({ kind: "pilih" }, (s) => s.sign)
    .exhaustive();
}

/** The line read when a step opens. */
export function introText(labels: Labels, spec: Spec, step: Step) {
  return (
    step.call ??
    match(step)
      .with({ kind: "tebak" }, () => labels.introTebak)
      .with({ kind: "tuding" }, (s) => (s.x < 0 ? fill(labels.introTudingFar, { far: s.far ?? "" }) : fill(labels.introTuding, { h: tagOf(spec.tags, s.x) })))
      .with({ kind: "coba" }, (s) => fill(labels.introCoba, { h: tagOf(spec.tags, s.x) }))
      .with({ kind: "diri" }, () => labels.introDiri)
      .with({ kind: "hitung" }, () => fill(labels.introHitung, { n: 2 ** spec.tags.length, r: spec.tags.length }))
      .with({ kind: "jebak" }, () => fill(labels.introJebak, { n: 2 ** spec.tags.length, r: spec.tags.length }))
      .with({ kind: "pilih" }, (s) => s.sign)
      .exhaustive()
  );
}
