import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { cantorCounter } from "./course";
import { answersFor, choiceValues, diagonal, positionOf } from "./rules";
import { answerLabel, optionText } from "./text";
import { laneVariables } from "./sign-text";
import { counterName, fill } from "./card-text";
import type { Book, Labels, Step, NilaiStep, TanyaStep, BalikStep } from "./types";
import type { Answer } from "./rules";

export const lanes = ({ size }: Book) => range(size);

const whenTambahPlaques = () => [];

/** Every text a plaque may carry in this step. */
export function plaqueTexts(labels: Labels, book: Book, step: Step): string[] {
  const counter = cantorCounter(book);
  const whenSusunPlaques = () => {
    const listLaneOptionTexts = (lane: number) => {
      const writeLaneOptionText = (choiceValue: number) =>
        optionText(labels, book, { kind: "value", value: choiceValue }, positionOf(book, lane));
      return map(choiceValues(book, diagonal(book, lane), positionOf(book, lane)), writeLaneOptionText);
    };
    return flatMap(lanes(book), listLaneOptionTexts);
  };
  const whenNilaiPlaques = (nilaiStep: NilaiStep) => {
    const writeStepOptionText = (choiceValue: number) =>
      optionText(labels, book, { kind: "value", value: choiceValue }, positionOf(book, nilaiStep.cardNumber - 1));
    return map(choiceValues(book, nilaiStep.diagonalValue, nilaiStep.cardNumber), writeStepOptionText);
  };
  const whenTanyaPlaques = (tanyaStep: TanyaStep) => {
    const writeAnswerLabel = (answer: Answer) => answerLabel(labels, book.mode, answer);
    return map(answersFor(book, counter, tanyaStep.cardNumber, !!tanyaStep.bluff), writeAnswerLabel);
  };
  const whenBalikPlaques = () => [labels.optDone];
  return match(step)
    .with({ kind: "susun" }, whenSusunPlaques)
    .with({ kind: "nilai" }, whenNilaiPlaques)
    .with({ kind: "tanya" }, whenTanyaPlaques)
    .with({ kind: "balik" }, whenBalikPlaques)
    .with({ kind: "tambah" }, whenTambahPlaques)
    .exhaustive();
}

/** Every line the sign may show in this step. */
export function signTexts(labels: Labels, book: Book, step: Step): string[] {
  const { mode } = book;
  const counter = counterName(labels, mode);
  const whenSusunSigns = () => {
    const fillLane = (lane: number) => fill(labels.signSusun, laneVariables(labels, book, lane, 0, 0));
    return [labels.signWait, ...map(lanes(book), fillLane)];
  };
  const whenBalikSigns = ({ tokens }: BalikStep) => [fill(labels.signBalik, { counter, t: tokens })];
  const whenTanyaSigns = ({ cardNumber }: TanyaStep) => [
    fill(labels.signTanya, laneVariables(labels, book, cardNumber - 1, 0, 0)),
  ];
  const whenNilaiSigns = ({ cardNumber }: NilaiStep) => [
    fill(labels.signNilai, laneVariables(labels, book, cardNumber - 1, 0, 0)),
  ];
  const whenTambahSigns = () => [labels.signTambah];
  return match(step)
    .with({ kind: "susun" }, whenSusunSigns)
    .with({ kind: "balik" }, whenBalikSigns)
    .with({ kind: "tanya" }, whenTanyaSigns)
    .with({ kind: "nilai" }, whenNilaiSigns)
    .with({ kind: "tambah" }, whenTambahSigns)
    .exhaustive();
}
