import { match } from "ts-pattern";
import { allowed, beats, cantor, diag, inWindow, posOf, wrongPos, type Answer, type Counter } from "./rules";
import type { Option, SessionState } from "./state";
import type { Book, Labels, Mode, Step, TanyaStep } from "./types";

/**
 * Turns the duel into in-world Unicode text and teaching messages. Lane i
 * pits card number i + 1 against position start + i.
 */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

const SUB = "₀₁₂₃₄₅₆₇₈₉";

/** Subscript digits: 12 → "₁₂". */
export const sub = (n: number) => String(n).replace(/\d/g, (d) => SUB[Number(d)] ?? d);

/** Card number k: "s₄", "Z₄", "f₄". */
export const cardName = (labels: Labels, mode: Mode, k: number) => fill(labels.modes[mode].card, { i: sub(k) });

export const counterName = (labels: Labels, mode: Mode) => labels.modes[mode].counter;

export const posText = (labels: Labels, mode: Mode, p: number) => fill(labels.modes[mode].pos, { p });

/** A value in a sentence: "pukul (1)", "memuat 3", "4 pukulan". */
export function valueWord(labels: Labels, mode: Mode, v: number, p: number) {
  const w = labels.modes[mode];
  return mode === "fungsi" ? fill(w.wordNum, { v }) : fill(v === 1 ? w.word1 : w.word0, { p });
}

/** The text on a bar: "1"/"0", the position itself or nothing (sets), the number (functions). */
export function cellText(labels: Labels, mode: Mode, v: number, p: number) {
  const w = labels.modes[mode];
  return mode === "fungsi" ? String(v) : fill(v === 1 ? w.cell1 : w.cell0, { p });
}

/** Everything a sentence about lane i may name (d: the card's value there, v: the counter-card's). */
export function laneVars(labels: Labels, book: Book, i: number, d: number, v: number) {
  const { mode } = book;
  const p = posOf(book, i);
  return {
    p,
    k: i + 1,
    card: cardName(labels, mode, i + 1),
    counter: counterName(labels, mode),
    pos: posText(labels, mode, p),
    v: valueWord(labels, mode, d, p),
    w: valueWord(labels, mode, v, p),
    next: valueWord(labels, mode, cantor(mode, d), p),
  };
}

/** Why value v in lane i against the card's value d wins the lane, copies it, or is not allowed. */
export function playText(labels: Labels, book: Book, i: number, d: number, v: number) {
  const words = labels.modes[book.mode];
  const vars = laneVars(labels, book, i, d, v);
  if (beats(book.mode, d, v)) return { ok: true, text: fill(words.good, vars) };
  return { ok: false, text: fill(allowed(book.mode, v) ? words.same : words.zero, vars) };
}

export const answerLabel = (labels: Labels, mode: Mode, a: Answer) =>
  match(a)
    .with({ kind: "pos" }, (x) => posText(labels, mode, x.p))
    .with({ kind: "none" }, () => labels.optNone)
    .with({ kind: "same" }, () => labels.optSame)
    .exhaustive();

/** The text on a plaque. `p` is the position the values are for. */
export function optionText(labels: Labels, book: Book, o: Option, p: number) {
  const words = labels.modes[book.mode];
  return match(o)
    .with({ kind: "value" }, (x) =>
      book.mode === "fungsi" ? fill(words.num, { v: x.v, p, counter: words.counter }) : fill(x.v === 1 ? words.on : words.off, { p })
    )
    .with({ kind: "answer" }, (x) => answerLabel(labels, book.mode, x.a))
    .with({ kind: "done" }, () => labels.optDone)
    .exhaustive();
}

/** Is the answer right, and why (Rio asked about card k). */
export function answerText(labels: Labels, book: Book, counter: Counter, step: TanyaStep, a: Answer) {
  const { mode } = book;
  const i = step.k - 1;
  const bluff = !!step.bluff;
  const vars = { ...laneVars(labels, book, i, 0, 0), n: book.size };
  const right = (): string => {
    if (bluff || !inWindow(book, step.k)) return fill(labels.tanyaFar, vars);
    return fill(labels.tanyaOk, { ...vars, why: playText(labels, book, i, diag(book, i), counter[i] ?? 0).text });
  };
  return match(a)
    .with({ kind: "pos" }, (x) => {
      if (x.p === vars.p) return { ok: true, text: right() };
      const at = { ...vars, at: posText(labels, mode, x.p), v: valueWord(labels, mode, counter[x.p - book.start] ?? 0, x.p) };
      return { ok: false, text: fill(wrongPos(book, counter, step.k, bluff, x.p) === "agree" ? labels.tanyaAgree : labels.tanyaUnknown, at) };
    })
    .with({ kind: "none" }, () => ({ ok: false, text: fill(labels.tanyaNone, vars) }))
    .with({ kind: "same" }, () => ({ ok: false, text: fill(labels.tanyaSame, vars) }))
    .exhaustive();
}

/** The one-line sign above the plaques. */
export function signText(labels: Labels, state: SessionState, step: Step) {
  const { book } = state;
  const counter = counterName(labels, book.mode);
  return match(step)
    .with({ kind: "susun" }, () =>
      state.lane >= book.size ? labels.signWait : fill(labels.signSusun, laneVars(labels, book, state.lane, 0, 0))
    )
    .with({ kind: "balik" }, () => fill(labels.signBalik, { counter, t: state.tokens }))
    .with({ kind: "tanya" }, (s) => fill(labels.signTanya, laneVars(labels, book, s.k - 1, 0, 0)))
    .with({ kind: "nilai" }, (s) => fill(labels.signNilai, laneVars(labels, book, s.k - 1, 0, 0)))
    .with({ kind: "tambah" }, () => labels.signTambah)
    .exhaustive();
}

/** The line read when a step opens. */
export function introText(labels: Labels, book: Book, step: Step) {
  const counter = counterName(labels, book.mode);
  return (
    step.call ??
    match(step)
      .with({ kind: "susun" }, () => fill(labels.introSusun, { counter }))
      .with({ kind: "balik" }, (s) => fill(labels.introBalik, { counter, t: s.tokens }))
      .with({ kind: "tanya" }, (s) => fill(labels.modes[book.mode].ask, laneVars(labels, book, s.k - 1, 0, 0)))
      .with({ kind: "nilai" }, (s) => fill(labels.introNilai, laneVars(labels, book, s.k - 1, s.d, s.d)))
      .with({ kind: "tambah" }, (s) => fill(labels.introTambah, { counter, at: s.at }))
      .exhaustive()
  );
}
