import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { holders, matrixOf } from "./rules";
import { clueText, fill, tagOf } from "./text";
import { answerText, cardText } from "./words";
import type {
  Labels,
  Specification,
  Step,
  TebakStep,
  ClueCard,
  TudingStep,
  HitungStep,
  JebakStep,
  PilihStep,
  CobaStep,
} from "./types";

const whenDiriPlaques = () => [];

const whenPilihPlaques = ({ options }: PilihStep) => options;

/** Every text a plaque may carry in this step. */
export function plaqueTexts(labels: Labels, specification: Specification, step: Step): string[] {
  const { tags, lists } = specification;
  const length = tags.length;
  const truth = matrixOf(lists, length);
  const whenTebakPlaques = ({ clues }: TebakStep) => {
    const writeClueSides = (clueCard: ClueCard) => [
      clueText(labels, tags, truth, clueCard, false),
      clueText(labels, tags, truth, clueCard, true),
    ];
    return flatMap(clues ?? [], writeClueSides);
  };
  const whenTudingPlaques = ({ far }: TudingStep) => {
    const writeAnswerText = (y: number) => answerText(labels, specification, { kind: "at", y });
    return [
      ...map(range(length), writeAnswerText),
      answerText(labels, specification, { kind: "far" }, far),
      labels.optNone,
    ];
  };
  const whenCobaPlaques = () => [labels.optMustahil];
  const whenHitungPlaques = (hitungStep: HitungStep) => {
    const writeCardVariants = (index: number) => {
      const markCardHolder = (x: number) => (holders(truth, index).includes(x) ? index : -1);
      return [
        cardText(labels, specification, hitungStep, index, []),
        cardText(labels, specification, hitungStep, index, map(range(length), markCardHolder)),
      ];
    };
    return flatMap(range(2 ** length), writeCardVariants);
  };
  const whenJebakPlaques = (jebakStep: JebakStep) => {
    const writeCardText = (index: number) => cardText(labels, specification, jebakStep, index, []);
    return map(range(2 ** length), writeCardText);
  };
  return match(step)
    .with({ kind: "tebak" }, whenTebakPlaques)
    .with({ kind: "tuding" }, whenTudingPlaques)
    .with({ kind: "coba" }, whenCobaPlaques)
    .with({ kind: "diri" }, whenDiriPlaques)
    .with({ kind: "hitung" }, whenHitungPlaques)
    .with({ kind: "jebak" }, whenJebakPlaques)
    .with({ kind: "pilih" }, whenPilihPlaques)
    .exhaustive();
}

const whenPilihSigns = ({ sign }: PilihStep) => [sign];

/** Every line the sign may show in this step. */
export function signTexts(labels: Labels, specification: Specification, step: Step): string[] {
  const { tags } = specification;
  const length = tags.length;
  const createHouseTag = (x: number) => tagOf(tags, x);
  const houseTags = map(range(length), createHouseTag);
  const whenTebakSigns = () => {
    const writeGuessSigns = (houseTag: string) => [
      fill(labels.signDiag, { h: houseTag }),
      fill(labels.signAbar, { h: houseTag }),
    ];
    return [labels.signTebak, ...flatMap(houseTags, writeGuessSigns)];
  };
  const whenTudingSigns = ({ x, far }: TudingStep) => [fill(labels.signTuding, { h: tagOf(tags, x, far) })];
  const whenCobaSigns = (cobaStep: CobaStep) => {
    const writeTrySign = (index: number) => fill(labels.signCoba, { h: tagOf(tags, cobaStep.x), k: index });
    return map(range(length + 1), writeTrySign);
  };
  const whenDiriSigns = () => [labels.signDiri];
  const whenHitungSigns = () => {
    const writeCardSign = (houseTag: string) => fill(labels.signKartu, { h: houseTag });
    const writeRemainderSign = (index: number) => fill(labels.signSisa, { u: 2 ** length - index, n: 2 ** length });
    return [...map(houseTags, writeCardSign), ...map(range(length + 1), writeRemainderSign)];
  };
  const whenJebakSigns = () => {
    const writeTwinSign = (houseTag: string) => fill(labels.signKembar, { h: houseTag });
    return [labels.signD, labels.signX, ...map(houseTags, writeTwinSign)];
  };
  return match(step)
    .with({ kind: "tebak" }, whenTebakSigns)
    .with({ kind: "tuding" }, whenTudingSigns)
    .with({ kind: "coba" }, whenCobaSigns)
    .with({ kind: "diri" }, whenDiriSigns)
    .with({ kind: "hitung" }, whenHitungSigns)
    .with({ kind: "jebak" }, whenJebakSigns)
    .with({ kind: "pilih" }, whenPilihSigns)
    .exhaustive();
}
