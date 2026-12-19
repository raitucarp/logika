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
export const cardName = ({ modes }: Labels, mode: Mode, k: number) => fill(modes[mode].card, { i: sub(k) });

export const counterName = ({ modes }: Labels, mode: Mode) => modes[mode].counter;

export const posText = ({ modes }: Labels, mode: Mode, p: number) => fill(modes[mode].pos, { p });

/** A value in a sentence: "pukul (1)", "memuat 3", "4 pukulan". */
export function valueWord(labels: Labels, mode: Mode, v: number, p: number) {
  const modeWords = labels.modes[mode];
  return mode === "fungsi" ? fill(modeWords.wordNum, { v }) : fill(v === 1 ? modeWords.word1 : modeWords.word0, { p });
}

/** The text on a bar: "1"/"0", the position itself or nothing (sets), the number (functions). */
export function cellText(labels: Labels, mode: Mode, v: number, p: number) {
  const modeWords = labels.modes[mode];
  return mode === "fungsi" ? String(v) : fill(v === 1 ? modeWords.cell1 : modeWords.cell0, { p });
}

/** Everything a sentence about lane i may name (d: the card's value there, v: the counter-card's). */
export function laneVars(labels: Labels, book: Book, index: number, d: number, v: number) {
  const { mode } = book;
  const pos = posOf(book, index);
  return {
    p: pos,
    k: index + 1,
    card: cardName(labels, mode, index + 1),
    counter: counterName(labels, mode),
    pos: posText(labels, mode, pos),
    v: valueWord(labels, mode, d, pos),
    w: valueWord(labels, mode, v, pos),
    next: valueWord(labels, mode, cantor(mode, d), pos),
  };
}

/** Why value v in lane i against the card's value d wins the lane, copies it, or is not allowed. */
export function playText(labels: Labels, book: Book, index: number, d: number, v: number) {
  const { mode } = book;
  const words = labels.modes[mode];
  const vars = laneVars(labels, book, index, d, v);
  if (beats(mode, d, v)) return { isOk: true, text: fill(words.good, vars) };
  return { isOk: false, text: fill(allowed(mode, v) ? words.same : words.zero, vars) };
}

export const answerLabel = (labels: Labels, mode: Mode, answer: Answer) =>
  match(answer)
    .with({ kind: "pos" }, ({ p }) => posText(labels, mode, p))
    .with({ kind: "none" }, () => labels.optNone)
    .with({ kind: "same" }, () => labels.optSame)
    .exhaustive();

/** The text on a plaque. `p` is the position the values are for. */
export function optionText(labels: Labels, book: Book, option: Option, p: number) {
  const { mode } = book;
  const words = labels.modes[mode];
  return match(option)
    .with({ kind: "value" }, ({ v }) =>
      mode === "fungsi" ? fill(words.num, { v, p, counter: words.counter }) : fill(v === 1 ? words.on : words.off, { p })
    )
    .with({ kind: "answer" }, ({ a }) => answerLabel(labels, mode, a))
    .with({ kind: "done" }, () => labels.optDone)
    .exhaustive();
}

/** Is the answer right, and why (Rio asked about card k). */
export function answerText(labels: Labels, book: Book, counter: Counter, step: TanyaStep, answer: Answer) {
  const { mode, size, start } = book;
  const i = step.k - 1;
  const isBluff = !!step.bluff;
  const vars = { ...laneVars(labels, book, i, 0, 0), n: size };
  const right = (): string => {
    if (isBluff || !inWindow(book, step.k)) return fill(labels.tanyaFar, vars);
    return fill(labels.tanyaOk, { ...vars, why: playText(labels, book, i, diag(book, i), counter[i] ?? 0).text });
  };
  return match(answer)
    .with({ kind: "pos" }, ({ p }) => {
      if (p === vars.p) return { isOk: true, text: right() };
      const at = { ...vars, at: posText(labels, mode, p), v: valueWord(labels, mode, counter[p - start] ?? 0, p) };
      return { isOk: false, text: fill(wrongPos(book, counter, step.k, isBluff, p) === "agree" ? labels.tanyaAgree : labels.tanyaUnknown, at) };
    })
    .with({ kind: "none" }, () => ({ isOk: false, text: fill(labels.tanyaNone, vars) }))
    .with({ kind: "same" }, () => ({ isOk: false, text: fill(labels.tanyaSame, vars) }))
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
    .with({ kind: "tanya" }, ({ k }) => fill(labels.signTanya, laneVars(labels, book, k - 1, 0, 0)))
    .with({ kind: "nilai" }, ({ k }) => fill(labels.signNilai, laneVars(labels, book, k - 1, 0, 0)))
    .with({ kind: "tambah" }, () => labels.signTambah)
    .exhaustive();
}

/** The line read when a step opens. */
export function introText(labels: Labels, book: Book, step: Step) {
  const { mode } = book;
  const counter = counterName(labels, mode);
  return (
    step.call ??
    match(step)
      .with({ kind: "susun" }, () => fill(labels.introSusun, { counter }))
      .with({ kind: "balik" }, ({ tokens }) => fill(labels.introBalik, { counter, t: tokens }))
      .with({ kind: "tanya" }, ({ k }) => fill(labels.modes[mode].ask, laneVars(labels, book, k - 1, 0, 0)))
      .with({ kind: "nilai" }, ({ k, d }) => fill(labels.introNilai, laneVars(labels, book, k - 1, d, d)))
      .with({ kind: "tambah" }, ({ at }) => fill(labels.introTambah, { counter, at }))
      .exhaustive()
  );
}
