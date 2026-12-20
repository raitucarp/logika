import { constant, find } from "lodash-es";
import { match } from "ts-pattern";
import { format as otherFormat, parse, type Rational } from "./rational";
import type {
  Format,
  Labels,
  Step,
  OtherString,
  SettleStep,
  PairStep,
  MixStep,
  OrderStep,
  SignStep,
  DigitsStep,
  BisectStep,
} from "./types";

/** Turns numbers, strings and steps into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

/** A pitch as written on the frame: "3/2", "1,414", "−1/4". */
export const number = ({ decimalMark }: Labels, rational: Rational, style: Format = "frac") =>
  otherFormat(rational, { style, mark: decimalMark, maxPlaces: 8 });

/** The same, for toasts (KaTeX-free Unicode reads fine inside sentences). */
export const numberOf = (labels: Labels, text: string, style: Format = "frac") => number(labels, parse(text), style);

export const styleOf = ({ format, kind }: Step): Format => format ?? (kind === "digits" ? "dec" : "frac");

const whenPairStrings = ({ left, right }: PairStep) => [...left, ...right];
const whenMixOrSignOrOrder = ({ strings }: MixStep | SignStep | OrderStep) => strings;
const otherwiseNoStrings = () => [];

/** Every string a step names, by id. */
export const stringsOf = (step: Step): OtherString[] =>
  match(step)
    .with({ kind: "pair" }, whenPairStrings)
    .with({ kind: "mix" }, { kind: "sign" }, { kind: "order" }, whenMixOrSignOrOrder)
    .otherwise(otherwiseNoStrings);

export const stringById = (step: Step, id: string | null) => {
  const isWantedString = (string: OtherString) => string.id === id;
  return id === null ? undefined : find(stringsOf(step), isWantedString);
};

/** The line read when a step opens (its own words first, then the general instruction). */
export function introText(labels: Labels, step: Step) {
  const {
    introSettleClaim,
    introSettle,
    introDigits,
    introPair,
    introAdd,
    introMultiply,
    introSign,
    introOrder,
    introBisect,
  } = labels;
  const whenSettleIntro = ({ claim, epsilon }: SettleStep) =>
    fill(claim ? introSettleClaim : introSettle, { eps: numberOf(labels, epsilon) });
  const whenDigitsIntro = ({ radicand }: DigitsStep) => fill(introDigits, { r: radicand });
  const whenMixIntro = ({ operation, target }: MixStep) =>
    fill(operation === "add" ? introAdd : introMultiply, { target: numberOf(labels, target) });
  const whenBisectIntro = ({ epsilon }: BisectStep) => fill(introBisect, { eps: numberOf(labels, epsilon) });
  const general = match(step)
    .with({ kind: "settle" }, whenSettleIntro)
    .with({ kind: "digits" }, whenDigitsIntro)
    .with({ kind: "pair" }, constant(introPair))
    .with({ kind: "mix" }, whenMixIntro)
    .with({ kind: "sign" }, constant(introSign))
    .with({ kind: "order" }, constant(introOrder))
    .with({ kind: "bisect" }, whenBisectIntro)
    .exhaustive();
  return step.say ? `${step.say} ${general}` : general;
}
