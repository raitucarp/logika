import { match } from "ts-pattern";
import { cantor, positionOf } from "./rules";
import type { SessionState } from "./state";
import type { Book, Labels, Step, TanyaStep, NilaiStep, BalikStep, TambahStep } from "./types";
import { constant } from "lodash-es";
import { cardName, counterName, fill, positionText, valueWord } from "./card-text";

/** Everything a sentence about lane i may name (d: the card's value there, v: the counter-card's). */
export function laneVariables(labels: Labels, book: Book, index: number, diagonalValue: number, counterValue: number) {
  const { mode } = book;
  const position = positionOf(book, index);
  return {
    p: position,
    k: index + 1,
    card: cardName(labels, mode, index + 1),
    counter: counterName(labels, mode),
    pos: positionText(labels, mode, position),
    v: valueWord(labels, mode, diagonalValue, position),
    w: valueWord(labels, mode, counterValue, position),
    next: valueWord(labels, mode, cantor(mode, diagonalValue), position),
  };
}

/** The one-line sign above the plaques. */
export function signText(labels: Labels, state: SessionState, step: Step) {
  const { book } = state;
  const counter = counterName(labels, book.mode);
  const whenSusunSign = () =>
    state.lane >= book.size ? labels.signWait : fill(labels.signSusun, laneVariables(labels, book, state.lane, 0, 0));
  const whenBalikSign = () => fill(labels.signBalik, { counter, t: state.tokens });
  const whenTanyaSign = ({ cardNumber }: TanyaStep) =>
    fill(labels.signTanya, laneVariables(labels, book, cardNumber - 1, 0, 0));
  const whenNilaiSign = ({ cardNumber }: NilaiStep) =>
    fill(labels.signNilai, laneVariables(labels, book, cardNumber - 1, 0, 0));
  return match(step)
    .with({ kind: "susun" }, whenSusunSign)
    .with({ kind: "balik" }, whenBalikSign)
    .with({ kind: "tanya" }, whenTanyaSign)
    .with({ kind: "nilai" }, whenNilaiSign)
    .with({ kind: "tambah" }, constant(labels.signTambah))
    .exhaustive();
}

/** The line read when a step opens. */
export function introText(labels: Labels, book: Book, step: Step) {
  const { mode } = book;
  const counter = counterName(labels, mode);
  const whenSusunIntro = () => fill(labels.introSusun, { counter });
  const whenBalikIntro = ({ tokens }: BalikStep) => fill(labels.introBalik, { counter, t: tokens });
  const whenTanyaIntro = ({ cardNumber }: TanyaStep) =>
    fill(labels.modes[mode].ask, laneVariables(labels, book, cardNumber - 1, 0, 0));
  const whenNilaiIntro = ({ cardNumber, diagonalValue }: NilaiStep) =>
    fill(labels.introNilai, laneVariables(labels, book, cardNumber - 1, diagonalValue, diagonalValue));
  const whenTambah = ({ at }: TambahStep) => fill(labels.introTambah, { counter, at });
  return (
    step.call ??
    match(step)
      .with({ kind: "susun" }, whenSusunIntro)
      .with({ kind: "balik" }, whenBalikIntro)
      .with({ kind: "tanya" }, whenTanyaIntro)
      .with({ kind: "nilai" }, whenNilaiIntro)
      .with({ kind: "tambah" }, whenTambah)
      .exhaustive()
  );
}
