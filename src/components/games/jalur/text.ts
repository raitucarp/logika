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

export const pairText = (labels: Labels, id: string) => {
  const [n, m] = parse(id);
  return fill(labels.pairText, { n, m });
};

export const chainText = (labels: Labels, nums: number[]) => join(map(nums, String), labels.chainSep);

export const callRule = (spec: Spec, call: Call): Rule => call.rule ?? spec.rule;
export const callCount = (call: Call): Count => call.count ?? "kursi";
export const isGuest = (spec: Spec, call: Call) => callRule(spec, call) !== spec.rule;

/** Why rower `id` sits where it sits (the skip rule, or the formula worked out). */
export function whySeat(labels: Labels, rule: Rule, formula: boolean, id: string) {
  const [n, m] = parse(id);
  const item = pairText(labels, id);
  const e = seatOf(rule, n, m);
  return match(rule)
    .with("lompat", () =>
      formula
        ? fill(labels.whyFormula, { item, m, pow: `2${sup(n)}`, p: 2 ** n, o: 2 * m + 1, e })
        : fill(labels.whySkip, { item, n, m, k: 2 * m + 1, e })
    )
    .with("duatiga", () => fill(labels.whyTwoThree, { item, pow2: `2${sup(n)}`, pow3: `3${sup(m)}`, p: 2 ** n, q: 3 ** m, e }))
    .exhaustive();
}

/** Why the seat (or code) of rower `id` is what it is. */
export function whyNumber(labels: Labels, rule: Rule, count: Count, id: string) {
  const why = whySeat(labels, rule, true, id);
  return count === "kode" ? fill(labels.whyCode, { why, c: seatOf(rule, ...parse(id)) - 1 }) : why;
}

/** How seat (or code) x is read back: halve until odd, then read the odd part. */
export function whyWho(labels: Labels, rule: Rule, count: Count, x: number) {
  const s = toSeat(count, x);
  const pre = count === "kode" ? fill(labels.codePrefix, { x, s }) : "";
  const pair = rowerAt(rule, s);
  const vars = { s, chain: chainText(labels, halves(s)), k: v2(s), o: oddOf(s) };
  const item = pair ? fill(labels.pairText, { n: pair[0], m: pair[1] }) : "";
  const body = match(rule)
    .with("lompat", () => fill(vars.k === 0 ? labels.decodeOddLompat : labels.decodeLompat, { ...vars, m: pair?.[1] ?? 0, item }))
    .with("duatiga", () =>
      pair
        ? fill(vars.k === 0 ? labels.decodeOddTwoThree : labels.decodeTwoThree, { ...vars, m: pair[1], pow3: `3${sup(pair[1])}`, item })
        : fill(labels.decodeEmpty, vars)
    )
    .exhaustive();
  return `${pre}${body}`;
}

/** "seat 2^n × odd" in words, for the toast that says a clan keeps boarding for ever. */
export const patternText = (labels: Labels, n: number) => (n === 0 ? labels.patternOdd : fill(labels.patternPow, { p: 2 ** n }));

/** What the board shows: who calls, the rower or number in large type, and what to do (or the work so far). */
export interface BoardView {
  phase: "naik" | "pacu" | "selesai";
  item: number;
  call: number;
  typed: string;
  work: number[];
  time: number;
  /** A tall canvas: no bank, rowers are typed as "suku,urutan". */
  tall: boolean;
}

export function boardText(labels: Labels, spec: Spec, v: BoardView) {
  const rowers = spec.board?.rowers ?? [];
  const calls = spec.race?.calls ?? [];
  const call = calls[Math.min(v.call, calls.length - 1)];
  if (v.phase === "selesai" || (v.phase === "pacu" && !call)) {
    return { title: labels.finishTitle, big: fill(labels.finishBig, { t: Math.round(v.time) }), sub: " " };
  }
  if (v.phase === "naik" || !call) {
    const hint = spec.rule === "duatiga" ? labels.subTwoThree : spec.board?.formula ? labels.subFormula : labels.subSkip;
    return {
      title: fill(labels.boardTitle, { i: Math.min(v.item + 1, rowers.length), n: rowers.length }),
      big: pairText(labels, rowers[Math.min(v.item, rowers.length - 1)] ?? "0,0"),
      sub: v.typed ? fill(labels.typedSeat, { v: v.typed }) : hint,
    };
  }
  const code = callCount(call) === "kode";
  const title = fill(isGuest(spec, call) ? labels.callTitleGuest : labels.callTitle, { i: v.call + 1, n: calls.length });
  if (call.who !== undefined) {
    const [n, m] = parse(call.who);
    const typed = v.typed ? fill(code ? labels.typedCode : labels.typedSeat, { v: v.typed }) : labels.subWho;
    return { title, big: fill(code ? labels.bigWhoCode : labels.bigWhoSeat, { n, m }), sub: typed };
  }
  const empty = includes(spec.tools, "kosong");
  const idle = v.tall ? (empty ? labels.subAtEmptyTall : labels.subAtTall) : empty ? labels.subAtEmpty : labels.subAt;
  return {
    title,
    big: fill(code ? labels.bigAtCode : labels.bigAtSeat, { x: call.at ?? 0 }),
    sub: v.typed ? fill(labels.typedPair, { v: v.typed }) : v.work.length > 1 ? chainText(labels, v.work) : idle,
  };
}

/** The line Sari calls when a call opens. */
export function callIntro(labels: Labels, spec: Spec, call: Call) {
  if (call.say) return call.say;
  const code = callCount(call) === "kode";
  const pre = isGuest(spec, call) ? labels.guestPrefix : "";
  const line =
    call.who !== undefined
      ? fill(code ? labels.callWhoCode : labels.callWhoSeat, { item: pairText(labels, call.who) })
      : fill(code ? labels.callAtCode : labels.callAtSeat, { x: call.at ?? 0 });
  return `${pre}${line}`;
}
