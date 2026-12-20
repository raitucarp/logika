import { join, map } from "lodash-es";
import { match } from "ts-pattern";
import { halves, oddOf, parse, rowerAt, seatOf, toSeat, exponentOfTwo } from "./rules";
import type { Call, Count, Labels, Rule, Specification } from "./types";

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

const toSuperscriptDigit = (digit: string) => SUPS[Number(digit)] ?? digit;

/** A number in superscript digits, for powers on in-world signs: 2³. */
export const superscript = (exponent: number) => map(String(exponent), toSuperscriptDigit).join("");

export const pairText = ({ pairText }: Labels, id: string) => {
  const [clanNumber, rowerNumber] = parse(id);
  return fill(pairText, { n: clanNumber, m: rowerNumber });
};

export const chainText = ({ chainSeparator }: Labels, numbers: number[]) => join(map(numbers, String), chainSeparator);

export const callRule = ({ rule }: Specification, call: Call): Rule => call.rule ?? rule;

export const callCount = ({ count }: Call): Count => count ?? "kursi";

export const isGuest = (specification: Specification, call: Call) =>
  callRule(specification, call) !== specification.rule;

/** Why rower `id` sits where it sits (the skip rule, or the formula worked out). */
export function whySeat(labels: Labels, rule: Rule, isFormula: boolean, id: string) {
  const { whyFormula, whySkip, whyTwoThree } = labels;
  const [clanNumber, rowerNumber] = parse(id);
  const item = pairText(labels, id);
  const seat = seatOf(rule, clanNumber, rowerNumber);
  const whenLompatSeat = () =>
    isFormula
      ? fill(whyFormula, {
          item,
          m: rowerNumber,
          pow: `2${superscript(clanNumber)}`,
          p: 2 ** clanNumber,
          o: 2 * rowerNumber + 1,
          e: seat,
        })
      : fill(whySkip, { item, n: clanNumber, m: rowerNumber, k: 2 * rowerNumber + 1, e: seat });
  const whenTwoThreeSeat = () =>
    fill(whyTwoThree, {
      item,
      pow2: `2${superscript(clanNumber)}`,
      pow3: `3${superscript(rowerNumber)}`,
      p: 2 ** clanNumber,
      q: 3 ** rowerNumber,
      e: seat,
    });
  return match(rule).with("lompat", whenLompatSeat).with("duatiga", whenTwoThreeSeat).exhaustive();
}

/** Why the seat (or code) of rower `id` is what it is. */
export function whyNumber(labels: Labels, rule: Rule, count: Count, id: string) {
  const why = whySeat(labels, rule, true, id);
  return count === "kode" ? fill(labels.whyCode, { why, c: seatOf(rule, ...parse(id)) - 1 }) : why;
}

/** How seat (or code) x is read back: halve until odd, then read the odd part. */
export function whyWho(labels: Labels, rule: Rule, count: Count, x: number) {
  const { codePrefix, pairText, decodeOddLompat, decodeLompat, decodeOddTwoThree, decodeTwoThree, decodeEmpty } =
    labels;
  const seat = toSeat(count, x);
  const pre = count === "kode" ? fill(codePrefix, { x, s: seat }) : "";
  const pair = rowerAt(rule, seat);
  const variables = { s: seat, chain: chainText(labels, halves(seat)), k: exponentOfTwo(seat), o: oddOf(seat) };
  const item = pair ? fill(pairText, { n: pair[0], m: pair[1] }) : "";
  const whenLompatDecoded = () =>
    fill(variables.k === 0 ? decodeOddLompat : decodeLompat, { ...variables, m: pair?.[1] ?? 0, item });
  const whenTwoThreeDecoded = () =>
    pair
      ? fill(variables.k === 0 ? decodeOddTwoThree : decodeTwoThree, {
          ...variables,
          m: pair[1],
          pow3: `3${superscript(pair[1])}`,
          item,
        })
      : fill(decodeEmpty, variables);
  const body = match(rule).with("lompat", whenLompatDecoded).with("duatiga", whenTwoThreeDecoded).exhaustive();
  return `${pre}${body}`;
}
