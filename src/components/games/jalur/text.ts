import { includes, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { halves, oddOf, parse, rowerAt, seatOf, toSeat, v2 } from "./rules";
import type { Call, Count, Labels, Rule, Spec } from "./types";

/** Turns the jalur's arithmetic into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** A number in superscript digits, for powers on in-world signs: 2³. */
export const sup = (n: number) => map(String(n), (d) => SUPS[Number(d)] ?? d).join("");

export const pairText = ({ pairText }: Labels, id: string) => {
  const [n, m] = parse(id);
  return fill(pairText, { n, m });
};

export const chainText = ({ chainSep }: Labels, nums: number[]) => join(map(nums, String), chainSep);

export const callRule = ({ rule }: Spec, call: Call): Rule => call.rule ?? rule;
export const callCount = ({ count }: Call): Count => count ?? "kursi";
export const isGuest = (spec: Spec, call: Call) => callRule(spec, call) !== spec.rule;

/** Why rower `id` sits where it sits (the skip rule, or the formula worked out). */
export function whySeat(labels: Labels, rule: Rule, isFormula: boolean, id: string) {
  const { whyFormula, whySkip, whyTwoThree } = labels;
  const [n, m] = parse(id);
  const item = pairText(labels, id);
  const seat = seatOf(rule, n, m);
  return match(rule)
    .with("lompat", () =>
      isFormula
        ? fill(whyFormula, { item, m, pow: `2${sup(n)}`, p: 2 ** n, o: 2 * m + 1, e: seat })
        : fill(whySkip, { item, n, m, k: 2 * m + 1, e: seat })
    )
    .with("duatiga", () => fill(whyTwoThree, { item, pow2: `2${sup(n)}`, pow3: `3${sup(m)}`, p: 2 ** n, q: 3 ** m, e: seat }))
    .exhaustive();
}

/** Why the seat (or code) of rower `id` is what it is. */
export function whyNumber(labels: Labels, rule: Rule, count: Count, id: string) {
  const why = whySeat(labels, rule, true, id);
  return count === "kode" ? fill(labels.whyCode, { why, c: seatOf(rule, ...parse(id)) - 1 }) : why;
}

/** How seat (or code) x is read back: halve until odd, then read the odd part. */
export function whyWho(labels: Labels, rule: Rule, count: Count, x: number) {
  const { codePrefix, pairText, decodeOddLompat, decodeLompat, decodeOddTwoThree, decodeTwoThree, decodeEmpty } = labels;
  const s = toSeat(count, x);
  const pre = count === "kode" ? fill(codePrefix, { x, s }) : "";
  const pair = rowerAt(rule, s);
  const vars = { s, chain: chainText(labels, halves(s)), k: v2(s), o: oddOf(s) };
  const item = pair ? fill(pairText, { n: pair[0], m: pair[1] }) : "";
  const body = match(rule)
    .with("lompat", () => fill(vars.k === 0 ? decodeOddLompat : decodeLompat, { ...vars, m: pair?.[1] ?? 0, item }))
    .with("duatiga", () =>
      pair
        ? fill(vars.k === 0 ? decodeOddTwoThree : decodeTwoThree, { ...vars, m: pair[1], pow3: `3${sup(pair[1])}`, item })
        : fill(decodeEmpty, vars)
    )
    .exhaustive();
  return `${pre}${body}`;
}

/** "seat 2^n × odd" in words, for the toast that says a clan keeps boarding for ever. */
export const patternText = ({ patternOdd, patternPow }: Labels, n: number) => (n === 0 ? patternOdd : fill(patternPow, { p: 2 ** n }));

/** What the board shows: who calls, the rower or number in large type, and what to do (or the work so far). */
export interface BoardView {
  readonly phase: "naik" | "pacu" | "selesai";
  readonly item: number;
  readonly call: number;
  readonly typed: string;
  readonly work: number[];
  readonly time: number;
  /** A tall canvas: no bank, rowers are typed as "suku,urutan". */
  readonly isTall: boolean;
}

export function boardText(labels: Labels, spec: Spec, boardView: BoardView) {
  const { time, isTall } = boardView;
  const { board, race, rule, tools } = spec;
  const { finishTitle, finishBig, subTwoThree, subFormula, subSkip, boardTitle, typedSeat, callTitleGuest, callTitle, typedCode, subWho, bigWhoCode, bigWhoSeat, subAtEmptyTall, subAtTall, subAtEmpty, subAt, bigAtCode, bigAtSeat, typedPair } = labels;
  const rowers = board?.rowers ?? [];
  const calls = race?.calls ?? [];
  const call = calls[Math.min(boardView.call, calls.length - 1)];
  if (boardView.phase === "selesai" || (boardView.phase === "pacu" && !call)) {
    return { title: finishTitle, big: fill(finishBig, { t: Math.round(time) }), sub: " " };
  }
  if (boardView.phase === "naik" || !call) {
    const hint = match(rule)
      .when(() => rule === "duatiga", () => subTwoThree)
      .when(() => board?.formula, () => subFormula)
      .otherwise(() => subSkip);
    return {
      title: fill(boardTitle, { i: Math.min(boardView.item + 1, rowers.length), n: rowers.length }),
      big: pairText(labels, rowers[Math.min(boardView.item, rowers.length - 1)] ?? "0,0"),
      sub: boardView.typed ? fill(typedSeat, { v: boardView.typed }) : hint,
    };
  }
  const isCode = callCount(call) === "kode";
  const title = fill(isGuest(spec, call) ? callTitleGuest : callTitle, { i: boardView.call + 1, n: calls.length });
  if (call.who !== undefined) {
    const [n, m] = parse(call.who);
    const typed = boardView.typed ? fill(isCode ? typedCode : typedSeat, { v: boardView.typed }) : subWho;
    return { title, big: fill(isCode ? bigWhoCode : bigWhoSeat, { n, m }), sub: typed };
  }
  const isEmptyCase = includes(tools, "kosong");
  const idle = match(isTall)
    .when(() => isTall, () => isEmptyCase ? subAtEmptyTall : subAtTall)
    .when(() => isEmptyCase, () => subAtEmpty)
    .otherwise(() => subAt);
  return {
    title,
    big: fill(isCode ? bigAtCode : bigAtSeat, { x: call.at ?? 0 }),
    sub: match(boardView)
      .when(() => boardView.typed, () => fill(typedPair, { v: boardView.typed }))
      .when(() => boardView.work.length > 1, () => chainText(labels, boardView.work))
      .otherwise(() => idle),
  };
}

/** The line Sari calls when a call opens. */
export function callIntro(labels: Labels, spec: Spec, call: Call) {
  const { say, who, at } = call;
  const { guestPrefix, callWhoCode, callWhoSeat, callAtCode, callAtSeat } = labels;
  if (say) return say;
  const isCurrentlyCode = callCount(call) === "kode";
  const pre = isGuest(spec, call) ? guestPrefix : "";
  const line =
    who !== undefined
      ? fill(isCurrentlyCode ? callWhoCode : callWhoSeat, { item: pairText(labels, who) })
      : fill(isCurrentlyCode ? callAtCode : callAtSeat, { x: at ?? 0 });
  return `${pre}${line}`;
}
